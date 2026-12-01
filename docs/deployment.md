# Hướng dẫn Triển khai: Supabase + Vercel + Cloudflare Subdomain

## Bước 1: Khởi tạo Cơ sở dữ liệu & Kho ảnh trên Supabase (Miễn phí)
1. Đăng nhập [supabase.com](https://supabase.com) và tạo 1 Project mới (chọn Region gần Việt Nam như **Singapore** để tải nhanh).
2. Vào **SQL Editor** → tạo New Query → dán toàn bộ nội dung tệp `supabase/schema.sql` và bấm **Run**.
3. Vào **Storage** → bấm **New Bucket**:
   - Tên bucket: `wedding-media`
   - Bật tùy chọn **Public bucket** → bấm **Save**.
4. Vào **Project Settings → API** và sao chép 3 giá trị:
   - `Project URL` → điền vào `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → điền vào `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret key → điền vào `SUPABASE_SERVICE_ROLE_KEY`

## Bước 2: Đẩy mã nguồn & Triển khai lên Vercel
1. Đẩy thư mục dự án lên một repository GitHub (Private hoặc Public).
2. Vào [vercel.com](https://vercel.com) → **Add New Project** → chọn repository vừa đẩy.
3. Trong mục **Environment Variables**, thêm đầy đủ 6 biến:
   - `ADMIN_PIN`: Mã PIN 6 chữ số bí mật của bạn (ví dụ `868686`)
   - `SESSION_SECRET`: Chuỗi ngẫu nhiên dài tối thiểu 32 ký tự (có thể tạo bằng `openssl rand -hex 32`)
   - `NEXT_PUBLIC_SITE_URL`: URL subdomain chính thức (ví dụ `https://wedding.tenmiencuaban.com`)
   - `NEXT_PUBLIC_SUPABASE_URL`: URL lấy ở Bước 1
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Anon key lấy ở Bước 1
   - `SUPABASE_SERVICE_ROLE_KEY`: Service role key lấy ở Bước 1
4. Bấm **Deploy** và chờ bản build hoàn tất.

## Bước 3: Gắn Subdomain qua Cloudflare DNS
1. Trong **Vercel Dashboard → Project → Settings → Domains**, nhập subdomain của bạn (ví dụ `wedding.tenmiencuaban.com`) và bấm **Add**.
2. Vercel sẽ hiển thị yêu cầu cấu hình bản ghi `CNAME` (thường là `cname.vercel-dns.com`).
3. Mở **Cloudflare Dashboard** → chọn tên miền gốc → mục **DNS → Records** → bấm **Add record**:
   - **Type**: `CNAME`
   - **Name**: `wedding` (tên subdomain)
   - **Target**: `cname.vercel-dns.com`
   - **Proxy status**: Chọn **DNS only (đám mây xám)** lúc cấp SSL lần đầu (hoặc **Proxied (đám mây cam)** nếu bật SSL/TLS Mode ở bước dưới là `Full (strict)`). Khuyến nghị dùng **DNS only** để Vercel tự cấp và gia hạn SSL mượt nhất, hoặc nếu dùng Proxied thì bắt buộc vào **SSL/TLS → Overview** chọn chế độ **Full (strict)** để tránh lỗi vòng lặp chuyển hướng (`ERR_TOO_MANY_REDIRECTS`).
4. Quay lại Vercel bấm **Refresh** để xác nhận trạng thái **Valid Configuration** và chứng chỉ HTTPS đã sẵn sàng.

## Bước 4: Kiểm tra chia sẻ Zalo / Messenger
- Mở trang `/admin` bằng mã PIN của bạn để tải ảnh cưới, cấu hình QR và tạo link mời cá nhân hóa.
- Dán thử một link dạng `https://wedding.tenmiencuaban.com/?to=Anh+Nam` vào khung chat Zalo (hoặc Zalo/Facebook Sharing Debugger) để xác nhận ảnh thumbnail và tiêu đề cá nhân hóa hiển thị chuẩn xác.
