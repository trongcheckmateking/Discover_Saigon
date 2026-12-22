# Hẹn nhau ở Sài Gòn · Hành trình 3D

**Bản 2, đủ 41 chương.** Xem [các thay đổi và cách xuất MP4](PHIEN-BAN-2.md). Mỗi điểm là một cảnh WebGL tự dựng, có đường bay, điểm quan sát và nguồn đối chiếu. Không phải bản quét, bản vẽ đo đạc hay sơ đồ chỉ đường. Một đoạn nội thất chỉ đại diện cho phạm vi được nêu ở thẻ **Có gì ở đây?**.

## Mở bản HTML
1. Tải về và mở file `Hen-Nhau-O-Sai-Gon-3D.html` bằng Chrome hoặc trình duyệt hỗ trợ WebGL 2. Không cần máy chủ hay mạng để chạy các cảnh.
2. **Bay theo phim** xem cảnh hiện tại; **Tour liên tục** đi qua các cảnh đã dựng. Sơ đồ giữa các cảnh không mô phỏng đường đi.
3. **Chức năng › Đi tự do**: kéo để xoay, WASD/phím mũi tên hoặc nút cảm ứng để đi. Mục **Chức năng › Có gì ở đây?** đổi thẳng đến từng điểm, kể cả tầng hoặc khu tách riêng.
4. Bấm **Chức năng › Chế độ nhẹ** nếu điện thoại chậm. Link tư liệu mở ngoài ứng dụng và cần mạng. Không hứa một mức FPS cố định.

## Source
- `engine.js`: camera, chế độ xem, tương tác, sơ đồ và điểm tham quan.
- `shell.html`: giao diện, CSS và khung đóng gói offline.
- `*.js` theo tên từng điểm: mô hình, vật liệu, đường bay và liên kết nguồn.
- `make.py`: sinh registry rồi gói Three.js, giao diện và các mô-đun vào một file HTML.
- `HAU-KY-VA-NGUON.md`: chuẩn đối chiếu và ghi chú phạm vi. Xem `DOI-CHIEU-NHIP-PHO.md` để biết tình trạng từng mốc của bản này.
- Cài Node.js và Python 3. Chạy `npm ci`, rồi `python3 make.py --strict`. HTML được xuất cùng thư mục, mã nguồn không cần tài khoản.
- `quality.py` là bài kiểm thử Chromium dùng trong lúc tích hợp; cần Playwright cho Python và Chromium tương thích. Dùng biến `CHROME_BIN` nếu Chromium không cùng bố cục thư mục thử.

## Thêm một điểm mới
Tạo mô-đun xuất `build({T})` và thêm tọa độ gần đúng vào `make.py`. Mỗi cảnh khai báo mô hình, mốc camera, chức năng thu hút khách, giới hạn khám phá, nguồn và phạm vi minh họa. Mốc có `cut:true` chuyển trực tiếp và không giả vờ xuyên qua sàn hoặc tường. Sau khi dựng cần kiểm riêng lối ngoài, lối trong (nếu có), mặt tiền, các mốc xem gần và giao diện dọc.

Phần dựng và chữ do dự án tạo. Tư liệu bên ngoài là nguồn đối chiếu hoặc dẫn xem; không sao chép ảnh, tour ảo hay mô hình đính kèm. Thư viện Three.js dùng giấy phép MIT (xem `THREE-LICENSE.txt`).
