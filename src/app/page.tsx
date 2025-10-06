// import Image from "next/image";
"use client"
import { useState, useRef, useEffect, useCallback } from "react";
// import { Upload } from "../Components/Upload";
import Image from "next/image";
// import Loading from '../Components/Loading'
import ThreeDotLoading from "../Components/ThreeDotLoading";
import { v4 as uuidv4 } from 'uuid';
import Compo from "../Components/Compo";


interface Message {
  message: string;
  isUser: boolean;
  uuid: string;
};

export default function Home() {
  const [isloading, Setisloading] = useState<boolean>(false);
  const [messages, setmessages] = useState<Message[]>([]);
  const [isupload, setisupload] = useState<boolean>(false)
  const [upload, setupload] = useState<boolean>(false);
  const [iszero, setiszero] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>('');

  const scrollref = useRef<HTMLDivElement | null>(null);
  const textaerascrollref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (scrollref.current) {
      scrollref.current.scrollTop = scrollref.current.scrollHeight;
    }

    const node = scrollref.current;

    return () => {
      if (node) {
        node.scrollTop = node.scrollHeight;
      }
    }
  }, [messages]);

  useEffect(() => {
    const el = textaerascrollref.current;
    if (!el) return;

    if (el.offsetHeight <= 256) {
      el.style.height = '42px';
    }

    const next = `${el.scrollHeight}px`;
    el.style.height = next;

    return () => {

    }
  }, [inputValue]);


  const uploadfile = useCallback(
    async (file?: File) => {
      if (!file) {
        setisupload(true)
        const el = document.createElement('input');
        el.setAttribute('type', 'file');
        el.setAttribute('accept', 'application/pdf');
        el.addEventListener('change', async () => {
          if (el.files && el.files.length > 0) {
            const file = el.files.item(0);
            if (file) {
              const formdata = new FormData();
              formdata.append('pdf', file);

              const uploaddata = await fetch('http://localhost:8000/upload', { method: "POST", body: formdata });

              const _issended = await uploaddata.json();
              console.log(_issended);
              setisupload(false);
            }
          }
        })
        el.click();
      } else {
        setupload(true);
        const formdata = new FormData();
        formdata.append('pdf', file);
        const uploaddata = await fetch('http://localhost:8000/upload', { method: "POST", body: formdata });
        const _issended = await uploaddata.json();
        console.log(_issended);
        setupload(false);
      }
    },
    [],
  );

  const handesubmitmsg = useCallback(
    async (msg: string) => {
      const _uid = uuidv4();

      setmessages(prevmessages => [...prevmessages, {
        message: msg,
        isUser: true,
        uuid: uuidv4()
      }, {
        message: '', // Empty initial message
        isUser: false,
        uuid: _uid
      }]);

      Setisloading(true);

      try {
        const res = await fetch("http://localhost:8000/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: msg }),
        });

        if (!res.body) {
          console.error("No response body received");
          return;
        }

        let gatherd: string = "";
        const _read = res.body?.getReader();

        const decoder = new TextDecoder("utf-8");

        while (true) {
          const { done, value } = await _read.read();

          if (done) {
            Setisloading(false);
            break;
          }

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk
            .split('\n')
            .filter(line => line.trim() !== '')
            .map(line => line.replace(/^data:\s*/, ''));

          for (const line of lines) {
            try {
              const parsed = JSON.parse(line);
              gatherd = gatherd.length !== 0 ? gatherd.concat(parsed.data) : parsed.data;

              setmessages(prev =>
                prev.map(m =>
                  m.uuid === _uid
                    ? { ...m, message: gatherd }
                    : m
                )
              );
            } catch (jsonError) {
              console.error('JSON parse error:', jsonError);
              // continue; // Skip invalid JSON
            }
          }
        };

      } catch (error) {
        alert(error);
        console.error(error);
        Setisloading(false);
      };
    },
    [],
  );




  return (
    <div className="h-screen w-full m-0 flex box-border items-center">

      <div className={`${iszero ? "w-8" : "w-[27%] "} overflow-x-hidden overflow-y-auto transition-all duration-100 h-[100%] border-l-0 flex flex-col bg-[#181818] items-center`}>
        <div className=" flex justify-end w-full p-1">
          <div><Image onClick={() => setiszero((prev) => !prev)} src="/sidebar.svg" className="invert-100 cursor-pointer" width={27} height={27} alt="sidebar image" /></div>
        </div>
        {/* <div className="flex h-[40%] flex-col w-full p-1 px-10 justify-center items-center">
          <div onClick={() => uploadfile()} className={`border cursor-pointer px-3 rounded-xl p-1 flex flex-col items-center justify-center ${isupload ? "pointer-events-none bg-stone-900" : ""} `}>
            <h2>Upload a file</h2>
            <Upload />
          </div>
        </div>
        <fieldset className="border border-b-0 border-l-0 border-r-0 w-full">
          <legend className="text-center px-2.5">OR</legend>
        </fieldset>
        <div className="w-full p-2 h-[40%]">
          <div onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy' }} onDrop={(e) => { e.preventDefault(); uploadfile(e.dataTransfer.files[0]); console.log("hy this is my dropd file ..", e.dataTransfer.files[0]) }} className={`border ${upload ? "pointer-events-none bg-stone-900" : ""} relative border-dashed hover:bg-stone-800 flex justify-center items-center h-full rounded-2xl`}>
            <div className="flex flex-col justify-center items-center gap-3">
              <Image className="invert-75 h-auto w-[120px]" width={100} height={100} alt="upload image" src='/upload.svg' priority />
              <p>Drag & Drop your Pdf Here</p>
            </div>
            <div className={`${upload ? "opacity-100" : "opacity-0 pointer-events-none"} transition-opacity duration-100 absolute`}>
              <Loading />
            </div>
          </div>
        </div> */}
      </div>
      <div className="flex-1 flex flex-col h-[100%] box-border">
        <div className="h-10 flex bg-[#212121] justify-end pr-2 box-border">
          <div className="w-fit flex items-center font-bold gap-2.5 h-full">
            <button className="p-1 cursor-pointer rounded-2xl px-2 text-black bg-white">Log in</button>
            <button className="p-1 cursor-pointer rounded-2xl px-2 border border-stone-600">Sign up</button>
          </div>
        </div>
        <div ref={scrollref} className="bg-[#212121] flex-1 custom overflow-y-auto">
          {messages.map((value) => {
            return (
              <div className="w-full max-w-[778px] box-border mx-auto px-3 text-white p-1 flex flex-col" key={value.uuid}>
                {value.isUser ? <p className="self-end px-3 w-fit max-w-[60%] p-1 bg-[#303030] rounded-xl">
                  {value.message}
                </p> : <div className="self-start px-3 w-full p-1 rounded-xl">
                  <Compo value={value} />
                </div>}
              </div>
            );
          })}
          {isloading ? <ThreeDotLoading /> : ""}
          {/* <div id="llm" className="px-3 w-fit p-1 rounded-xl"></div> */}
        </div>
        <div className="flex gap-3.5 h-[10%] justify-center bg-[#212121] items-center w-full">

          <div className="flex relative max-w-2xl bg-[#343434] p-2 box-border rounded-full justify-between items-center gap-1 h-[50px] mx-auto w-[85%]">

            <div className="p-1.5 cursor-pointer rounded-full hover:bg-stone-600">
              <Image src="/add.svg" className="invert-100" width={23} height={23} alt="atech something" />
            </div>

            <textarea
              name="inputtext"
              ref={textaerascrollref}
              onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (inputValue.trim()) {
                    handesubmitmsg(inputValue);
                    setInputValue('');
                  }
                }
              }}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setInputValue(e.target.value)}
              value={inputValue}
              className="p-2 flex-1 relative top-1 h-[42px] focus:outline-0 custom mx-auto max-h-[256px] max-w-[700px] bg-[#343434] self-end rounded-xl px-1 resize-none block" placeholder="type your query here">
            </textarea>

            <div className="p-1.5 cursor-pointer self-center rounded-full bg-white">
              {isloading ? <Image src="/open.svg" alt="responce is open" width={23} height={23} /> : <Image onClick={(e) => {
                e.preventDefault();
                if (inputValue.trim()) {
                  handesubmitmsg(inputValue);
                  setInputValue('');
                }
              }} src="/send.svg" alt="send prompt" width={23} height={23} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
