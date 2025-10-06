
const ThreeDotLoading = () => {
    return (
        <div className="flex ml-1 items-center justify-start">
            <div className="flex space-x-2">
                <div className="w-2 h-2 bg-[#b8b8b8] rounded-full animate-bounce-high"></div>
                <div className="w-2 h-2 bg-[#b0b0b0] rounded-full animate-bounce-high" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-[#b0b0b0] rounded-full animate-bounce-high" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <style>{`
        @keyframes bounce-high {
          0%, 10%, 50%, 90%, 100% {
            transform: translateY(0);
          }
          30% {
            transform: translateY(-12px);
          }
        }
        
        .animate-bounce-high {
          animation: bounce-high 1.2s ease-in-out infinite;
        }
      `}</style>
        </div>
    );
};

export default ThreeDotLoading;