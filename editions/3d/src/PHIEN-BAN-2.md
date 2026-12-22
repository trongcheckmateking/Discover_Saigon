# Hẹn nhau ở Sài Gòn 3D — Bản 2

## HTML xem và khám phá

- Mở tệp HTML trong Chrome hỗ trợ WebGL 2. Ứng dụng không cần mạng khi mở cảnh; liên kết dẫn nguồn cần mạng.
- **Hành trình** chuyển thẳng đến 41 chương, phủ đủ 36 mốc của dự án gốc.
- **Chức năng** cạnh Hành trình gom bản đồ, thông tin địa điểm, đi tự do, phụ đề, chế độ nhẹ và toàn màn hình (nếu máy hỗ trợ).
- Bản đồ minh họa có khung toàn tuyến và khung phóng theo vùng. Chọn điểm trên bản đồ rồi bấm nút xem chương.
- Phụ đề nằm giữa, phía dưới như bản 2D. Menu không che cảnh khi đóng.
- **Có gì ở đây?** giải thích chi tiết quan sát được và phần nào chỉ minh họa; không phải chỉ đường hoặc quét nguyên mặt bằng.

## Video dài

- MP4 là video một tệp, chạy từ Bến Thành đến Cần Giờ, không chèn màn bản đồ, trang giới thiệu địa điểm hay màn đen giữa chương. Nhạc nền được tổng hợp cho bản này.
- Camera di chuyển trong từng mô hình. Những nơi hoặc phòng tách rời được ghép rất ngắn giữa hai khung đang chuyển động, thay vì cho camera xuyên tường hoặc giả lập cả quãng đường ngoài đời. Đây không phải one-take theo từng mét đường.
- Video giữ toàn bộ 41 chương, nhưng rút nhịp so với tour HTML. Trình phát hỗ trợ chương có thể nhảy theo tên điểm.
- Dựng lại video bằng Python với Playwright, Pillow, NumPy, Chromium, FFmpeg và FFprobe; ví dụ:
  `python cinema.py Hen-Nhau-O-Sai-Gon-3D-Ban-2.html Sai-Gon-3D-Phim-Dai.mp4 --work film-cache --workers 4`
- Điều chỉnh `--width`, `--height` và `--fps` trên máy render nhanh hơn. Dùng một cache mới khi đổi mã hoặc thông số.

## Giới hạn

Các cảnh và làn xe dựa trên tư liệu nhưng được dựng tay. Đội xe giao thông là mẫu phổ thông, không xác nhận tuyến buýt, biển số hay mật độ xe thực tế. Không gán mặt bằng giả cho các sảnh chưa xác minh. Bản đồ giúp định hướng và không dùng để điều hướng ngoài đời.
