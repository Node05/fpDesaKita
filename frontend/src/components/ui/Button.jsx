const variants = {
    primary: "bg-primary-300 text-white hover:bg-primary-200",
    secondary: "bg-secondary-300 text-white hover:bg-secondary-200",
    outline: "border border-gray text-gray hover:bg-gray-100",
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
                rounded-xl
                font-medium
                transition
                ${variants[variant]}
                ${className}`}
            {...props}
        >
            {children}
        </button>
    );

}