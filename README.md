# Hẹn nhau ở Sài Gòn

Hai bản trải nghiệm độc lập. Cả hai chạy offline sau khi đã tải tệp; chỉ các liên kết nguồn ngoài cần mạng.

| Bản | Nội dung | Cách mở |
| --- | --- | --- |
| **HTML 2.5D v6** | 10 phút, 81 mốc cảnh, 35 điểm không lặp trong mục Bản đồ, phụ đề Việt–Anh. | Từ thư mục repo, chạy `python editions/2.5d/build.py` (Windows có thể dùng `py`), rồi mở `Hen-Nhau-O-Sai-Gon-v6.html`. |
| **Hành trình 3D, bản 2** | 41 chương WebGL có đường bay, thẻ giới thiệu và chế độ đi tự do. | Mở trực tiếp [editions/3d/index.html](editions/3d/index.html) trong bản tải về bằng Chrome có WebGL 2. |

Tải cả repository bằng **Code → Download ZIP** rồi giải nén. Không cần npm hay tài khoản cho các bản đã đóng gói. Bản 2.5D chia tài nguyên nhúng thành các phần; công cụ ghép tự kiểm tra từng phần và SHA-256 của HTML hoàn chỉnh. HTML sau khi ghép vẫn là mã có thể đọc và chỉnh sửa, có sẵn nhạc, hình và phông.

## Xem bản 2.5D

- **Khởi hành** để xem hành trình liền mạch, có tua cảnh và phát lặp.
- **Hành trình → Bản đồ → Có gì ở đây?** để xem nội dung khu vực, chuyển điểm và phát cảnh trực tiếp. Các đường chấm là nối minh họa, không phải đường đi thực.
- **Chức năng** nằm cạnh Hành trình: chất lượng, tiếng Việt/Anh, âm thanh, phụ đề và toàn màn hình nếu trình duyệt hỗ trợ.
- Ghé các cụm Nhà hát–Đồng Khởi–Nguyễn Huệ, Suối Tiên–Thảo Cầm Viên, các trường đại học, chợ hoa Hồ Thị Kỷ và đoạn Cần Giờ. Nhiều cảnh trong một địa điểm không được tính thành nhiều điểm trên bản đồ.
- Bản dựng cách điệu. Không phải khảo sát giao thông, sơ đồ dẫn đường hay bản sao đầy đủ của từng nội thất. Tốc độ hiển thị phụ thuộc máy.

## Mã nguồn 3D

Xem [editions/3d/src/README.md](editions/3d/src/README.md) để dựng lại, kiểm thử và xem ghi chú tư liệu. Three.js sử dụng giấy phép MIT; các thông báo SIL OFL của phông chữ được giữ trong HTML. Nhạc và đồ họa nhúng thuộc bản dựng dự án; các liên kết ảnh/bản đồ/tour bên ngoài chỉ dùng để đối chiếu.
