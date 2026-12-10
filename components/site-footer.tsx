import { FaInstagram, FaTelegramPlane, FaWhatsapp } from "react-icons/fa"

const categoryLinks = [
  { label: "نوشابه", href: "#" },
  { label: "چیپس", href: "#" },
  { label: "کیک", href: "#" },
  { label: "کوکی", href: "#" },
  { label: "آبنبات", href: "#" },
  { label: "نوشیدنی انرژی‌زا", href: "#" },
]

const helpLinks = [
  { label: "درباره‌ی ما", href: "#" },
  { label: "تماس با ما", href: "#" },
  { label: "سوالات متداول", href: "#" },
  { label: "قوانین و مقررات", href: "#" },
]

const socials = [
  { name: "اینستاگرام", href: "#", Icon: FaInstagram },
  { name: "تلگرام", href: "#", Icon: FaTelegramPlane },
  { name: "واتساپ", href: "#", Icon: FaWhatsapp },
]

export function SiteFooter() {
  return (
    <footer className="rounded-t-[2.5rem] bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          {/* ستون ۱: برند */}
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-lg font-black text-primary-foreground">
                خ
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight">خوش‌مزه</span>
            </div>

            <p className="mt-3 text-sm text-background/70">
              تنقلات و نوشیدنی‌هایی که فرق دارن.
            </p>

            <p className="mt-4 text-sm leading-relaxed text-background/70">
              آدرس: تهران، خیابان نمونه، پلاک ۰
            </p>

            <div className="mt-5 flex items-center gap-3">
              {socials.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  aria-label={name}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-background/10 text-background transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"
                >
                  <Icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
          </div>

          {/* ستون ۲: دسته‌بندی‌ها */}
          <div>
            <h3 className="font-display text-sm font-extrabold text-background">دسته‌بندی‌ها</h3>
            <ul className="mt-4 space-y-2.5">
              {categoryLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-background/70 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ستون ۳: راهنما */}
          <div>
            <h3 className="font-display text-sm font-extrabold text-background">راهنما</h3>
            <ul className="mt-4 space-y-2.5">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-background/70 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ردیف پایین: کپی‌رایت + نمادهای اعتماد */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-background/10 pt-6 sm:flex-row">
          <p className="text-xs text-background/50">
            © تمام حقوق برای خوش‌مزه محفوظ است.
          </p>

          <div className="flex items-center gap-2">
            {/* جای نمادهای اعتماد (اینماد، ساماندهی و...) — بعداً کد/عکس واقعی هرکدوم رو همینجا جایگزین کن */}
            <div className="flex h-9 w-16 items-center justify-center rounded-lg bg-background/10 text-[10px] text-background/50">
              نماد ۱
            </div>
            <div className="flex h-9 w-16 items-center justify-center rounded-lg bg-background/10 text-[10px] text-background/50">
              نماد ۲
            </div>
            <div className="flex h-9 w-16 items-center justify-center rounded-lg bg-background/10 text-[10px] text-background/50">
              نماد ۳
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
