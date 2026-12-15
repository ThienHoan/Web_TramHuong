// Draft: change the version when the owner approves revised policy text.
// Removing ".draft" also removes the draft notice and lets search engines index the pages.
// Keep in step with apps/api/src/legal/legal-acceptance.ts.
export const LEGAL_POLICY_VERSION = "2026-12-15";
export const LEGAL_POLICY_IS_DRAFT = LEGAL_POLICY_VERSION.endsWith(".draft");
export const SHOP_CONTACT = {
  brand: "Thiên Phúc",
  email: "Hoan64735@gmail.com",
  phone: "0356176878",
  zaloUrl: "https://zalo.me/0356176878",
  facebookUrl: "https://www.facebook.com/hoann.thiens/",
  address: "153 Lý Thái Tổ, Hương Trà, Thành phố Huế",
  // Seller identity (Điều 11 Luật TMĐT 122/2025), from the household business certificate.
  legalName: "Hộ kinh doanh Đậu Trọng Hòa",
  legalNameEn: "Dau Trong Hoa Household Business",
  owner: "Đậu Trọng Hòa",
  taxId: "040073028567",
  registeredAddress: "67 Nguyễn Phúc Thái, Phường Kim Long, Thành phố Huế",
  registeredOn: "12/01/2026",
  registrationAuthority: {
    vi: "Phòng Kinh tế, Hạ tầng và Đô thị, UBND phường Kim Long, Thành phố Huế",
    en: "Economic, Infrastructure and Urban Affairs Office, Kim Long Ward People's Committee, Hue City",
  },
  registration: {
    vi: "Giấy chứng nhận đăng ký hộ kinh doanh số 040073028567, đăng ký lần đầu ngày 12/01/2026, do Phòng Kinh tế, Hạ tầng và Đô thị, UBND phường Kim Long, Thành phố Huế cấp",
    en: "Household business registration certificate No. 040073028567, first registered on 12/01/2026, issued by the Economic, Infrastructure and Urban Affairs Office, Kim Long Ward People's Committee, Hue City",
  },
} as const;
export const legalAcceptance = () => ({
  accepted: true as const,
  version: LEGAL_POLICY_VERSION,
});
// Footer "Privacy settings" link dispatches this to reopen the analytics consent banner.
export const PRIVACY_SETTINGS_EVENT = "thienphuc:open-privacy-settings";
export const POLICY_KEYS = [
  "privacy",
  "terms",
  "shipping",
  "returns",
  "rights",
] as const;
export type PolicyKey = (typeof POLICY_KEYS)[number];
export const POLICY_TITLES: Record<PolicyKey, { vi: string; en: string }> = {
  privacy: { vi: "Bảo vệ dữ liệu cá nhân", en: "Personal data and privacy" },
  terms: { vi: "Điều kiện giao dịch", en: "Terms of sale" },
  shipping: { vi: "Vận chuyển và thanh toán", en: "Delivery and payment" },
  returns: { vi: "Đổi trả và hoàn tiền", en: "Returns and refunds" },
  rights: {
    vi: "Yêu cầu dữ liệu và khiếu nại",
    en: "Data requests and complaints",
  },
};
export type LegalFact = {
  label: string;
  value: string;
  href?: string;
  mono?: boolean;
};
export type LegalSection = {
  title: string;
  paragraphs: string[];
  facts?: LegalFact[];
};
export function policySections(key: PolicyKey, en: boolean): LegalSection[] {
  const t = (vi: string, english: string) => (en ? english : vi);
  const section = (
    vi: string,
    english: string,
    ...paragraphs: [string, string][]
  ): LegalSection => ({
    title: t(vi, english),
    paragraphs: paragraphs.map(([v, e]) => t(v, e)),
  });
  const contact: LegalSection = {
    ...section("Đầu mối liên hệ", "Contact point", [
      "Chủ sở hữu website và người bán hàng. Yêu cầu về dữ liệu cá nhân, đơn hàng và khiếu nại gửi qua email hoặc số điện thoại dưới đây.",
      "Website owner and seller. Send personal data, order and complaint requests to the email or phone number below.",
    ]),
    facts: [
      { label: t("Người bán", "Seller"), value: t(SHOP_CONTACT.legalName, SHOP_CONTACT.legalNameEn) },
      { label: t("Thương hiệu", "Brand"), value: SHOP_CONTACT.brand },
      { label: t("Chủ hộ", "Owner"), value: SHOP_CONTACT.owner },
      { label: t("Mã số thuế / Mã số HKD", "Tax ID / Business code"), value: SHOP_CONTACT.taxId, mono: true },
      {
        label: t("Đăng ký hộ kinh doanh", "Business registration"),
        value: t(
          `Đăng ký lần đầu ngày ${SHOP_CONTACT.registeredOn}`,
          `First registered ${SHOP_CONTACT.registeredOn}`,
        ),
      },
      { label: t("Nơi cấp", "Issued by"), value: t(SHOP_CONTACT.registrationAuthority.vi, SHOP_CONTACT.registrationAuthority.en) },
      { label: t("Trụ sở đăng ký", "Registered office"), value: SHOP_CONTACT.registeredAddress },
      { label: t("Cửa hàng", "Store"), value: SHOP_CONTACT.address },
      { label: "Email", value: SHOP_CONTACT.email, href: `mailto:${SHOP_CONTACT.email}` },
      { label: t("Điện thoại", "Phone"), value: SHOP_CONTACT.phone, href: `tel:${SHOP_CONTACT.phone}`, mono: true },
    ],
  };
  if (key === "privacy")
    return [
      contact,
      section(
        "Dữ liệu và mục đích",
        "Data and purposes",
        [
          "Tài khoản: email, thông tin hồ sơ và phiên đăng nhập để xác thực và quản lý tài khoản qua Supabase Auth. Mật khẩu đi qua dịch vụ xác thực, không được nhập vào chatbot.",
          "Accounts: email, profile and session information support authentication and account management through Supabase Auth. Passwords belong in the authentication flow, never in chat.",
        ],
        [
          "Đặt hàng: tên, số điện thoại, địa chỉ, email nếu có, giỏ hàng và thông tin đơn để xử lý giao dịch, giao hàng và hỗ trợ. Không dùng việc đặt hàng làm đồng ý nhận quảng cáo.",
          "Orders: name, phone, address, optional email, cart and order details support transactions, delivery and customer support. Placing an order does not subscribe you to advertising.",
        ],
        [
          "Liên hệ: họ tên, email, chủ đề và nội dung lời nhắn được dùng để phản hồi yêu cầu. Vui lòng không gửi mật khẩu, số thẻ, giấy tờ định danh hoặc thông tin nhạy cảm không cần thiết.",
          "Contact: name, email, topic and message are used to answer your request. Do not send passwords, card numbers, identity documents or unnecessary sensitive information.",
        ],
      ),
      section("Đề nghị hợp tác", "Partnership enquiries", [
        "Form hợp tác thu họ tên, điện thoại, email, khu vực, kinh nghiệm và nội dung đề nghị, lưu như một yêu cầu liên hệ để trao đổi về hợp tác. Không tự đăng ký người gửi vào danh sách quảng cáo.",
        "The partnership form collects name, phone, email, region, experience and proposal details, stored as a contact enquiry to discuss the proposal. It does not subscribe the sender to advertising.",
      ]),
      section(
        "Dịch vụ nhận dữ liệu",
        "Service providers",
        [
          "Supabase lưu dữ liệu ứng dụng, tài khoản và ảnh. Khi chức năng tương ứng được bật, GHN nhận thông tin cần giao hàng, SMTP gửi email giao dịch, SePay hỗ trợ đối chiếu chuyển khoản và Cloudflare nhận token xác minh form.",
          "Supabase stores application data, accounts and images. When enabled, GHN receives delivery details, SMTP handles transactional email, SePay supports bank-transfer reconciliation and Cloudflare receives form-verification tokens.",
        ],
        [
          "Chat hiển thị rõ trợ lý AI. Server xử lý câu hỏi để tìm sản phẩm; khi Gemini được bật ở chế độ catalog_only, chỉ từ khóa lấy từ tên sản phẩm, ngân sách, ngôn ngữ và danh sách sản phẩm công khai được gửi cho Google. Không chuyển tiếp nguyên văn câu hỏi hay lịch sử chat trong chế độ này.",
          "Chat is labelled as an AI assistant. The server processes your question to find products. When Gemini is enabled with catalog_only, only catalog-derived keywords, budget, locale and public product candidates are sent to Google. Raw questions and chat history are not forwarded in this mode.",
        ],
        [
          "Một số nhà cung cấp có thể xử lý dữ liệu ngoài Việt Nam. Vị trí project Supabase, bên xử lý email, cấu hình lưu trữ và hồ sơ liên quan cần được chủ cửa hàng xác minh; việc thuê VPS Việt Nam không xác định vị trí của các dịch vụ này.",
          "Some providers may process data outside Vietnam. The seller must verify the Supabase project region, email processor, storage settings and related records. A Vietnam-based VPS does not determine these services’ locations.",
        ],
      ),
      section(
        "Cookie, bộ nhớ trình duyệt và phân tích",
        "Cookies, browser storage and analytics",
        [
          "Website sử dụng phiên đăng nhập, giỏ hàng và thông tin checkout để vận hành. Lựa chọn “Ghi nhớ” trên trang đăng nhập lưu email trên thiết bị. Chat mới chỉ giữ hội thoại trong bộ nhớ trang; nút xóa chat cũng xóa bản lịch sử cũ trên thiết bị nếu có.",
          "The site uses login sessions, cart and checkout information to operate. The login “Remember me” option saves your email on the device. New chat conversations stay in page memory; clearing chat also removes any previous stored history on this device.",
        ],
        [
          "Phân tích tùy chọn chỉ hoạt động sau lựa chọn đồng ý, theo chế độ được bật. Bạn có thể từ chối hoặc thay đổi lựa chọn ở “Cài đặt quyền riêng tư”; việc từ chối không ngăn mua hàng. Khi đang tắt, website không hiển thị banner xin đồng ý cho chức năng phân tích đó.",
          "Optional analytics requires consent and an enabled collection mode. Decline or change your choice using “Privacy settings”; declining does not prevent shopping. When analytics is disabled, its consent banner is not shown.",
        ],
        [
          "Khi bật, phân tích dùng Google Analytics 4 (Google) và đặt cookie _ga sau khi bạn đồng ý. Chỉ gửi đường dẫn trang đã ẩn mã đơn/tham số, mã sản phẩm, giá, số lượng và nhóm lựa chọn giao hàng/thanh toán. Không gửi họ tên, điện thoại, email, địa chỉ, mã đơn hay dữ liệu thanh toán; tắt tín hiệu quảng cáo và Google Signals. Từ chối hoặc thu hồi đồng ý sẽ dừng gửi và xóa cookie _ga trên trang này.",
          "When enabled, analytics uses Google Analytics 4 (Google) and sets _ga cookies after you consent. Only page paths with order IDs and query parameters removed, product IDs, prices, quantities and delivery/payment categories are sent. No names, phone numbers, emails, addresses, order IDs or payment data are sent; advertising signals and Google Signals are off. Declining or withdrawing consent stops sending and removes _ga cookies for this site.",
        ],
      ),
      section(
        "Lưu trữ và quyền của bạn",
        "Retention and your rights",
        [
          "Tài khoản: lưu đến khi bạn yêu cầu xóa. Nếu tài khoản không đăng nhập trong 24 tháng, cửa hàng có thể xóa sau khi gửi email báo trước.",
          "Accounts: kept until you ask us to delete them. If an account has not signed in for 24 months, the store may delete it after notifying you by email.",
        ],
        [
          "Liên hệ và đề nghị hợp tác: lưu 12 tháng kể từ lần trao đổi cuối, sau đó xóa.",
          "Contact and partnership enquiries: kept for 12 months after the last exchange, then deleted.",
        ],
        [
          "Đơn hàng và chứng từ bán hàng: lưu theo thời hạn pháp luật về kế toán, thuế yêu cầu; hết thời hạn đó thì xóa thông tin người nhận.",
          "Orders and sales records: kept for the period required by accounting and tax law; recipient details are deleted after that period.",
        ],
        [
          "Nhật ký hệ thống: lưu tối đa 90 ngày để bảo mật và xử lý sự cố.",
          "System logs: kept for up to 90 days for security and troubleshooting.",
        ],
        [
          "Khi bạn yêu cầu xóa, cửa hàng xóa các dữ liệu không thuộc diện bắt buộc lưu và cho bạn biết phần nào phải giữ lại, kèm lý do.",
          "When you request deletion, the store deletes data that is not legally required to be kept and tells you which parts must be retained and why.",
        ],
        [
          "Bạn có thể yêu cầu được biết, xem, sửa, xóa, hạn chế hoặc phản đối xử lý, rút đồng ý và khiếu nại qua đầu mối ở trên. Việc xử lý yêu cầu cần xác minh người yêu cầu và xét nghĩa vụ lưu trữ áp dụng; không gửi mật khẩu hay OTP để xác minh.",
          "You may request information, access, correction, deletion, restriction, objection, consent withdrawal or complaint handling through the contact above. Requests require identity checks and consideration of applicable retention duties; never send passwords or OTPs for verification.",
        ],
      ),
    ];
  if (key === "terms")
    return [
      contact,
      section(
        "Kiểm tra trước khi đặt hàng",
        "Review before ordering",
        [
          "Kiểm tra sản phẩm, biến thể, số lượng, thông tin người nhận, phương thức nhận hàng, phí vận chuyển, ưu đãi và tổng tiền ở bước xác nhận. Có thể quay lại sửa trước khi bấm đặt hàng. Giá và tồn kho được server kiểm tra lại khi tạo đơn.",
          "Review products, variants, quantities, recipient details, delivery method, delivery fee, discounts and total before placing the order. You can return to edit before submission. The server rechecks prices and stock when creating the order.",
        ],
        [
          "Lựa chọn đồng ý điều kiện giao dịch tách biệt với phân tích và quảng cáo. Mã đơn hoặc mã QR không tự chứng minh đã nhận thanh toán; kiểm tra trạng thái thanh toán của đơn.",
          "Acceptance of sale terms is separate from analytics and advertising consent. An order ID or QR code alone does not prove payment; check the order’s payment status.",
        ],
      ),
      section(
        "Xác nhận đơn, giá và hủy đơn",
        "Order confirmation, prices and cancellation",
        [
          "Đơn hàng được nhận khi cửa hàng xác nhận qua điện thoại, Zalo hoặc email, hoặc khi trạng thái đơn được chuyển sang đã xác nhận. Cửa hàng xác nhận trong 24 giờ làm việc sau khi bạn đặt.",
          "An order is accepted when the store confirms it by phone, Zalo or email, or when the order status changes to confirmed. The store confirms within 24 business hours of your order.",
        ],
        [
          "Giá niêm yết đã gồm thuế. Phí vận chuyển (nếu có) hiển thị riêng ở bước thanh toán, trước khi bạn bấm đặt hàng.",
          "Listed prices include tax. Any delivery fee is shown separately at checkout, before you place the order.",
        ],
        [
          "Khi bạn yêu cầu, cửa hàng gửi kèm phiếu bán hàng hoặc biên nhận.",
          "On request, the store provides a sales slip or receipt.",
        ],
        [
          "Bạn được hủy đơn miễn phí khi hàng chưa giao cho đơn vị vận chuyển. Nếu đã chuyển khoản, cửa hàng hoàn tiền trong 5 ngày làm việc. Nếu cửa hàng không giao được, ví dụ hết hàng, cửa hàng báo cho bạn và hoàn toàn bộ số tiền đã trả.",
          "You may cancel free of charge before the goods are handed to the carrier. If you have already paid by transfer, the store refunds you within 5 business days. If the store cannot deliver, for example because an item is out of stock, it will tell you and refund the full amount paid.",
        ],
        [
          "Nếu cửa hàng cung cấp thông tin không chính xác hoặc không đầy đủ, bạn có quyền chấm dứt giao dịch và thông báo trong 30 ngày kể từ ngày giao kết, theo Điều 38 Luật Bảo vệ quyền lợi người tiêu dùng 2023.",
          "If the store provides inaccurate or incomplete information, you may terminate the transaction by giving notice within 30 days of the order, under Article 38 of the 2023 Consumer Protection Law.",
        ],
        [
          "Không có điều khoản nào nhằm loại trừ quyền khiếu nại hoặc quyền được bảo vệ theo pháp luật. Gợi ý từ AI không phải chứng nhận nguồn gốc, chất lượng hay công dụng y tế của sản phẩm.",
          "These terms do not waive complaint or statutory consumer rights. AI suggestions are not certificates of origin, quality or medical effects.",
        ],
      ),
    ];
  if (key === "shipping")
    return [
      contact,
      section(
        "Phí và phương thức",
        "Fees and methods",
        [
          "Phương thức giao nhận, phí và tổng tiền được hiển thị trong checkout trước khi đặt đơn. Nếu dùng báo giá GHN, báo giá có hạn dùng và cần tính lại khi thay đổi địa chỉ hoặc khi hết hạn.",
          "Delivery options, fees and total are shown in checkout before placing the order. GHN quotes expire and must be refreshed when the address changes or the quote expires.",
        ],
        [
          "Các phương thức trong ứng dụng gồm COD, chuyển khoản SePay và nhận tại cửa hàng tùy luồng checkout được hỗ trợ. Chỉ chuyển tiền theo thông tin hiển thị trong đơn của bạn; không gửi mật khẩu ngân hàng hoặc OTP cho cửa hàng hay chatbot.",
          "Supported checkout flows offer COD, bank transfer through SePay and/or store collection. Use the payment details shown on your order; never share bank passwords or OTPs with the store or chatbot.",
        ],
      ),
      section(
        "Phạm vi, thời gian và kiểm hàng",
        "Coverage, timing and inspection",
        [
          "Phạm vi giao: toàn quốc qua GHN.",
          "Coverage: nationwide via GHN.",
        ],
        [
          "Cửa hàng chuẩn bị hàng trong 1–2 ngày làm việc. Thời gian giao dự kiến 2–5 ngày tùy khu vực, theo báo giá của GHN.",
          "Orders are prepared within 1–2 business days. Estimated delivery is 2–5 days depending on the area, based on the GHN quote.",
        ],
        [
          "Phí vận chuyển tính theo báo giá GHN tại bước thanh toán.",
          "Delivery fees follow the GHN quote shown at checkout.",
        ],
        [
          "Nếu đơn trễ quá 3 ngày so với dự kiến, cửa hàng chủ động liên hệ báo cho bạn. Bạn có thể hủy đơn và được hoàn tiền nếu chưa nhận hàng.",
          "If an order is more than 3 days late, the store will contact you. You may cancel and receive a refund if you have not yet received the goods.",
        ],
        [
          "Bạn được xem hàng khi nhận. Nếu hàng sai mẫu hoặc hư hỏng, bạn có thể từ chối nhận.",
          "You may inspect the goods on delivery and refuse them if they are the wrong item or damaged.",
        ],
        [
          `Nhận tại cửa hàng: ${SHOP_CONTACT.address}, mở cửa 08:00–21:00 mỗi ngày. Mang theo mã đơn khi đến lấy.`,
          `Store collection: ${SHOP_CONTACT.address}, open 08:00–21:00 daily. Bring your order ID when collecting.`,
        ],
      ),
    ];
  if (key === "returns")
    return [
      contact,
      section("Gửi yêu cầu đổi trả", "Request a return", [
        `Liên hệ ${SHOP_CONTACT.email} hoặc ${SHOP_CONTACT.phone} với mã đơn, vấn đề gặp phải và ảnh sản phẩm nếu cần. Không gửi số thẻ, mật khẩu hoặc OTP. Cửa hàng cần xem xét yêu cầu trước khi hướng dẫn gửi hàng.`,
        `Contact ${SHOP_CONTACT.email} or ${SHOP_CONTACT.phone} with your order ID, issue and relevant product photos. Do not send card numbers, passwords or OTPs. The store must review the request before providing return instructions.`,
      ]),
      section(
        "Điều kiện đổi trả và hoàn tiền",
        "Return and refund conditions",
        [
          "Thời hạn: gửi yêu cầu trong 7 ngày kể từ khi nhận hàng.",
          "Window: send your request within 7 days of receiving the goods.",
        ],
        [
          "Được đổi hoặc trả khi hàng lỗi, hư hỏng do vận chuyển, giao sai mẫu hoặc sai số lượng, hoặc không đúng mô tả.",
          "Returns or exchanges apply to faulty items, transit damage, wrong items or quantities, or goods not as described.",
        ],
        [
          "Hàng chưa sử dụng, còn tem hoặc niêm phong. Nhang, trầm, nụ đã đốt không được đổi trả, trừ khi lỗi có từ trước.",
          "Goods must be unused with labels or seals intact. Incense, agarwood or cones that have been burned cannot be returned unless the fault existed beforehand.",
        ],
        [
          "Cửa hàng chịu phí gửi hàng trả nếu lỗi từ phía cửa hàng. Nếu bạn đổi ý và cửa hàng đồng ý nhận lại, bạn chịu phí này.",
          "The store pays return shipping when the fault is the store's. If you change your mind and the store agrees to take the goods back, you pay return shipping.",
        ],
        [
          `Địa chỉ nhận hàng trả: ${SHOP_CONTACT.address}.`,
          `Return address: ${SHOP_CONTACT.address}.`,
        ],
        [
          "Hoàn tiền bằng chuyển khoản trong 5 ngày làm việc kể từ khi cửa hàng nhận và kiểm tra hàng trả.",
          "Refunds are made by bank transfer within 5 business days after the store receives and checks the returned goods.",
        ],
        [
          "Cửa hàng xác nhận đã nhận yêu cầu, khiếu nại trong 03 ngày làm việc, theo Điều 31 Luật Bảo vệ quyền lợi người tiêu dùng 2023. Các quyền của người tiêu dùng theo pháp luật vẫn được bảo lưu.",
          "The store acknowledges requests and complaints within 3 business days, under Article 31 of the 2023 Consumer Protection Law. Statutory consumer rights remain unaffected.",
        ],
      ),
    ];
  return [
    contact,
    section(
      "Yêu cầu về dữ liệu hoặc phản ánh đơn hàng",
      "Data requests or order complaints",
      [
        "Gửi yêu cầu qua email hoặc form liên hệ, nêu rõ mục đích: truy cập/sửa/xóa dữ liệu, rút đồng ý, hạn chế xử lý hoặc phản ánh về đơn hàng. Chỉ cung cấp thông tin tối thiểu để tìm đúng hồ sơ; không gửi mật khẩu, OTP hoặc bản chụp giấy tờ không được yêu cầu.",
        "Use email or the contact form and state the purpose: data access/correction/deletion, consent withdrawal, restriction or an order complaint. Provide only what is needed to locate your record; never send passwords, OTPs or unsolicited identity documents.",
      ],
      [
        "Phân tích tùy chọn có thể tắt ngay bằng nút “Cài đặt quyền riêng tư”. Với dữ liệu cần duy trì cho giao dịch hoặc nghĩa vụ pháp luật, cửa hàng cần xem xét căn cứ và giải thích phạm vi có thể xử lý yêu cầu.",
        "Optional analytics can be disabled immediately using “Privacy settings”. For records needed for transactions or legal duties, the seller must assess and explain which parts of a request can be fulfilled.",
      ],
      [
        `Cửa hàng phản hồi hoặc hướng dẫn yêu cầu về dữ liệu cá nhân trong 2 ngày làm việc, và xác nhận đã nhận phản ánh, khiếu nại về đơn hàng trong 03 ngày làm việc. Nếu cần thêm thời gian, cửa hàng báo lý do và thời hạn dự kiến. Người phụ trách: ${SHOP_CONTACT.owner}. Trang này không tự động xóa tài khoản, đơn hàng hoặc dữ liệu trên dịch vụ bên thứ ba.`,
        `The store responds to or gives guidance on personal data requests within 2 business days, and acknowledges order complaints within 3 business days. If more time is needed, the store explains why and gives an expected date. Responsible person: ${SHOP_CONTACT.owner}. This page does not automatically delete accounts, orders or data held by third parties.`,
      ],
    ),
  ];
}
