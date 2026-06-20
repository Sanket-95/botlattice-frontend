export default function PhoneFrame({ children, className = '' }) {
  return (
    <div className={`relative mx-auto flex-shrink-0 ${className}`} style={{ width: 300, height: 640 }}>
      <div className="absolute inset-0 rounded-[44px] bg-gradient-to-b from-gray-800 to-gray-900 shadow-2xl border border-gray-700">
        {/* Side buttons */}
        <div className="absolute left-[-3px] top-28 w-1 h-8  bg-gray-600 rounded-l" />
        <div className="absolute left-[-3px] top-40 w-1 h-14 bg-gray-600 rounded-l" />
        <div className="absolute left-[-3px] top-58 w-1 h-14 bg-gray-600 rounded-l" />
        <div className="absolute right-[-3px] top-36 w-1 h-20 bg-gray-600 rounded-r" />
        {/* Screen bezel */}
        <div className="absolute inset-[9px] rounded-[36px] bg-black overflow-hidden">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-b-2xl z-10 flex items-center justify-center">
            <div className="w-12 h-1 bg-gray-800 rounded-full" />
          </div>
          <div className="absolute inset-0 overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
