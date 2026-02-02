import toast from "react-hot-toast";
import { IoCheckmarkCircle, IoCloseCircle, IoClose } from "react-icons/io5";

export const showCustomToast = (message: string, type: 'success' | 'error' = 'success') => {
  toast.custom((t) => (
    <div
      className={`${t.visible ? 'animate-enter' : 'animate-leave'} w-auto bg-gradient-to-br from-zinc-900/40 to-zinc-900/20 backdrop-blur-xl border-[0.02px] border-slate-50/10 shadow-2xl rounded-full pointer-events-auto flex ring-1 ring-black ring-opacity-5 relative overflow-hidden`}
    >
      <div className="flex-1 w-full p-2">
        <div className="flex items-start">
          <div className="shrink-0">
            {type === 'success' ? (
              <IoCheckmarkCircle className="h-6 w-6 text-green-500" />
            ) : (
              <IoCloseCircle className="h-6 w-6 text-red-500" />
            )}
          </div>
          <div className="ml-3 flex-1">
            <p className="mt-1 text-sm text-zinc-400">
              {message}
            </p>
          </div>
        </div>
      </div>
      <div className="flex">
        <button
          onClick={() => toast.dismiss(t.id)}
          className="w-full border border-transparent rounded-none rounded-r-lg p-2 flex items-center justify-center text-sm font-medium text-zinc-400 hover:text-white focus:outline-none transition-colors"
        >
          <IoClose className="h-5 w-5" />
        </button>
      </div>
    </div>
  ));
};