export function SkipNavigationLink() {
  return (
    <a
      href="#main-content"
      className="fixed top-2 left-2 z-[100] rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100"
    >
      Bỏ qua điều hướng đến nội dung chính
    </a>
  )
}
