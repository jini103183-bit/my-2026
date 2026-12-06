import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

// 토스 디자인 규칙의 버튼 (docs/토스_디자인_규칙.md 4항). shadcn/ui 버튼 모양을 그대로 따르고 값만 TDS로.
// 크기: small 32/8/13, medium 38/10/15, large 48/14/17, xlarge 56/16/17
const tdsButton = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 font-tds font-semibold whitespace-nowrap select-none transition-[background-color,transform] duration-150 outline-none active:scale-[0.98] focus-visible:ring-3 focus-visible:ring-tds-focus-ring disabled:pointer-events-none disabled:opacity-30 aria-busy:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-tds-blue-500 text-white hover:bg-tds-blue-600 active:bg-tds-blue-700",
        danger: "bg-tds-red-500 text-white hover:bg-tds-red-600 active:bg-tds-red-700",
        dark: "bg-tds-grey-700 text-white hover:bg-tds-grey-800",
        "primary-weak": "bg-tds-blue-weak text-tds-blue-600 hover:bg-[rgba(100,168,255,0.25)]",
        "danger-weak": "bg-tds-red-weak text-tds-red-600 hover:bg-[rgba(251,136,144,0.25)]",
        "dark-weak": "bg-tds-grey-opacity-100 text-tds-grey-700 hover:bg-[rgba(2,32,71,0.09)]",
        ghost: "bg-transparent text-tds-grey-700 hover:bg-tds-grey-opacity-100",
      },
      size: {
        small: "h-8 rounded-[8px] px-3 text-[13px] [&_svg]:size-4",
        medium: "h-[38px] rounded-[10px] px-4 text-[15px] [&_svg]:size-[18px]",
        large: "h-12 rounded-[14px] px-5 text-[17px] [&_svg]:size-5",
        xlarge: "h-14 rounded-[16px] px-7 text-[17px] [&_svg]:size-5",
        icon: "size-10 rounded-[10px] [&_svg]:size-5",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "large" },
  },
);

type Props = ButtonPrimitive.Props & VariantProps<typeof tdsButton> & { loading?: boolean };

/** loading이면 글자를 감추고 점 세 개를 보여 준다 (TDS: 처리 중 + aria-busy) */
export function TdsButton({ className, variant, size, block, loading, children, ...props }: Props) {
  return (
    <ButtonPrimitive
      data-slot="tds-button"
      aria-busy={loading || undefined}
      className={cn(tdsButton({ variant, size, block }), className)}
      {...props}
    >
      <span className={cn("inline-flex items-center gap-1.5", loading && "invisible")}>{children}</span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 rounded-full bg-current"
              style={{ animation: `tds-dot 1s ${i * 0.15}s infinite ease-in-out` }}
            />
          ))}
        </span>
      )}
    </ButtonPrimitive>
  );
}

export { tdsButton };
