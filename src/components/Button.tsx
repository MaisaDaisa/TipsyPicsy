import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    children: ReactNode;
};

const buttonClassName =
    'inline-flex h-[58px] min-w-[117px] items-center justify-center border-2 border-brand-yellow bg-ink px-5 text-base font-black leading-none tracking-tight text-brand-yellow transition-colors hover:bg-brand-yellow hover:text-ink active:bg-brand-yellow active:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow disabled:cursor-not-allowed disabled:opacity-50';

export function Button({
    children,
    className = '',
    type = 'button',
    ...props
}: ButtonProps) {
    return (
        <button
            className={`${buttonClassName} ${className}`.trim()}
            type={type}
            {...props}
        >
            {children}
        </button>
    );
}
