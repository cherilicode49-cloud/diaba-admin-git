import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "light" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-right"
      richColors
      closeButton
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md text-slate-900 shadow-[0_14px_38px_-10px_rgba(15,23,42,0.2)] px-4 py-3.5",
          title: "text-xs font-bold tracking-tight",
          description: "text-xs text-slate-600",
          actionButton:
            "rounded-xl bg-orange-600 text-white text-xs font-semibold px-3 py-1.5",
          cancelButton:
            "rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1.5",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
