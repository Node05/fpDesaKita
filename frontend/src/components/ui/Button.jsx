const variants = {
    primary: "bg-primary-400 border border-black text-white hover:bg-primary-300",
    secondary: "bg-secondary-300 text-white hover:bg-secondary-200",
    outline: "bg-white border border-primary-500 text-primary-500 hover:bg-primary-100",
    danger: "bg-danger text-white hover:bg-danger-dark",
};

export default function Button({
    children,
    variant = "primary",
    className = "",
    ...props
}) {
    return (
        <button
            className={
                `px-10 py-1.5
                rounded-full
                font-primary
                text-body-1
                font-bold
                transition
                cursor-pointer
                disabled:opacity-60
                disabled:cursor-not-allowed
                ${variants[variant]}
                ${className}`}
            {...props}
        >
            {children}
        </button>
    );

}