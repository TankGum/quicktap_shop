---
title: Cách lấy link đánh giá Google Maps của quán (từng bước, 2 phút)
description: Hướng dẫn lấy đường link mở thẳng khung viết đánh giá Google Maps cho quán — trên máy tính, trên điện thoại, và cách tạo link bằng Place ID khi không tìm thấy nút.
date: 2026-12-02
cover: /assets/blog/dien-thoai-ban-do.webp
coverAlt: Điện thoại đang mở bản đồ
tags: google maps, link đánh giá, google business profile
---

Muốn khách để lại đánh giá, việc đầu tiên là có **một đường link mở thẳng khung viết đánh giá** của quán. Khách bấm vào là thấy ngay 5 ngôi sao để chọn, không phải tự gõ tên quán, không phải tìm đúng chi nhánh, không phải cuộn tìm nút "Viết bài đánh giá".

Bài này hướng dẫn 3 cách lấy link đó. Cách 1 và 2 cần bạn là chủ (hoặc người quản lý) Hồ sơ doanh nghiệp trên Google; cách 3 làm được với bất kỳ địa điểm nào.

## Trước khi bắt đầu: quán đã có Hồ sơ doanh nghiệp chưa?

Hồ sơ doanh nghiệp trên Google (Google Business Profile, trước đây là Google My Business) là "trang" của quán hiện trên Google Maps và Google Tìm kiếm. Nếu quán chưa có, hoặc đã có nhưng chưa được xác minh quyền sở hữu, bạn cần tạo và xác minh tại [business.google.com](https://business.google.com) trước. Không có hồ sơ thì không có chỗ nào để khách đánh giá.

## Cách 1: Lấy link trên máy tính

1. Đăng nhập tài khoản Google đang quản lý hồ sơ của quán.
2. Gõ tên quán vào Google Tìm kiếm. Phía trên kết quả sẽ hiện bảng quản lý hồ sơ của bạn.
3. Tìm nút **"Yêu cầu đánh giá"** hoặc **"Nhận thêm bài đánh giá"** (tên nút có thể khác một chút tùy phiên bản Google đang hiển thị).
4. Google hiện một đường link ngắn dạng `https://g.page/r/.../review`. Bấm **Sao chép**.

Đó chính là link đánh giá của quán. Dán thử vào trình duyệt ẩn danh: nếu thấy khung chọn sao hiện lên ngay là đúng.

## Cách 2: Lấy link trên điện thoại

1. Mở ứng dụng **Google Maps**, đăng nhập đúng tài khoản quản lý.
2. Vào trang hồ sơ của quán (bấm ảnh đại diện → mục doanh nghiệp của bạn).
3. Tìm mục **Khách hàng → Bài đánh giá**, rồi chọn **Nhận thêm bài đánh giá** hoặc **Chia sẻ biểu mẫu đánh giá**.
4. Chọn **Sao chép đường liên kết**.

## Cách 3: Tự tạo link bằng Place ID

Nếu bạn không thấy các nút ở trên (hoặc đang làm giúp một quán mà bạn không có quyền quản lý), có thể tự ghép link từ **Place ID** — mã định danh Google gán cho mỗi địa điểm:

1. Mở công cụ tra Place ID chính thức của Google: [Place ID Finder](https://developers.google.com/maps/documentation/places/web-service/place-id).
2. Gõ tên quán, chọn đúng địa điểm trên bản đồ, sao chép chuỗi Place ID (bắt đầu bằng `ChIJ...`).
3. Ghép vào sau đường link sau:

```
https://search.google.com/local/writereview?placeid=PLACE_ID_CUA_QUAN
```

Link này cũng mở thẳng khung viết đánh giá giống cách 1 và 2.

## Lấy được link rồi, dùng ở đâu?

Một đường link chỉ có tác dụng khi khách **thấy nó đúng lúc** — tức là khi vừa ăn xong, vừa thanh toán, vừa nhận phòng, lúc trải nghiệm còn nóng. Một vài chỗ hay dùng:

- **Tin nhắn Zalo, SMS** gửi sau khi khách đặt bàn hoặc đặt dịch vụ.
- **Hóa đơn, phiếu thanh toán** in kèm mã QR trỏ tới link.
- **Bảng hoặc standee đặt tại quầy, trên bàn**: khách chạm điện thoại (NFC) hoặc quét mã QR là mở link ngay.

Cách cuối cùng hiệu quả nhất với quán có khách ngồi tại chỗ, vì khách không phải nhớ gì cả. Nếu bạn muốn làm cách này, [bảng NFC 10x10](/san-pham/bang-nfc) và [standee để bàn A6](/san-pham/standee) của QuickTapReview được cài sẵn link đánh giá của quán — và đổi link được bất cứ lúc nào mà không phải làm bảng mới.

![Standee QR và NFC đặt trên bàn, mở thẳng trang đánh giá Google](https://res.cloudinary.com/dafrqitiv/image/upload/v1787630304/quicktap-products/attiheJXZPMComGdj.png "Link đánh giá in thành mã QR và nạp vào chip NFC trên standee để bàn")

## Lưu ý: link không thay cho việc phục vụ tốt

Link chỉ giúp khách **dễ** đánh giá hơn. Khách đánh giá mấy sao vẫn phụ thuộc vào trải nghiệm thật. Và theo chính sách của Google, bạn có thể mời **mọi** khách để lại đánh giá, nhưng không được chỉ mời khách hài lòng hay tặng quà để đổi lấy đánh giá — xem thêm bài [Có nên mua đánh giá Google?](/blog/co-nen-mua-danh-gia-google).
