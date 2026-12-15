// Content for the About page and the shared FAQ. Facts below were supplied by the shop owner.
export type Localized = { vi: string; en: string };
export const pick = (value: Localized, en: boolean) => (en ? value.en : value.vi);

export const ABOUT_FACTS = {
  founded: "2026",
  founder: "Đoàn Thị Trí Hải",
  city: "Huế",
  deliveryDays: "2–5",
} as const;

export const ABOUT_SECTIONS: { id: string; title: Localized; paragraphs: Localized[] }[] = [
  {
    id: "story",
    title: { vi: "Câu chuyện Thiên Phúc", en: "The Thiên Phúc story" },
    paragraphs: [
      {
        vi: "Trầm Hương Thiên Phúc là cơ sở trầm hương tại Huế, do bà Đoàn Thị Trí Hải sáng lập năm 2026.",
        en: "Thiên Phúc Agarwood is an agarwood workshop in Huế, Vietnam, founded in 2026 by Đoàn Thị Trí Hải.",
      },
      {
        vi: "Nghề làm trầm được gia đình truyền lại từ lâu đời. Thiên Phúc ra đời để tiếp nối nghề ấy và đưa hương trầm Huế đến gần hơn với người dùng hôm nay.",
        en: "Agarwood craft has been passed down in the family for generations. Thiên Phúc carries that craft forward and brings the scent of Huế agarwood to people today.",
      },
    ],
  },
  {
    id: "origin",
    title: { vi: "Nguồn gốc trầm", en: "Where our agarwood comes from" },
    paragraphs: [
      {
        vi: "Trầm của Thiên Phúc được lấy từ cây dó bầu (gió bầu) trồng tự nhiên tại Huế. Chúng tôi chọn nguyên liệu tại địa phương để biết rõ nguồn gốc của từng mẻ hàng.",
        en: "Our agarwood comes from Aquilaria (dó bầu) trees grown naturally in Huế. We source locally so we know where every batch comes from.",
      },
    ],
  },
  {
    id: "craft",
    title: { vi: "Cách chúng tôi làm", en: "How we make it" },
    paragraphs: [
      {
        vi: "Máy chỉ được dùng ở một công đoạn: vo viên nén thành nụ trầm, để nụ có hình dáng đồng đều.",
        en: "Machines are used for one step only: pressing the agarwood mixture into cones, so each cone has an even shape.",
      },
      {
        vi: "Các tác phẩm nghệ thuật và sản phẩm chế tác, chạm khắc đều được làm hoàn toàn bằng tay.",
        en: "Art pieces and carved works are made entirely by hand.",
      },
    ],
  },
  {
    id: "products",
    title: { vi: "Sản phẩm", en: "Our products" },
    paragraphs: [
      {
        vi: "Sản phẩm chính hiện nay là các loại nụ trầm đang bày bán trên website. Thiên Phúc sẽ cập nhật thêm mẫu mới trong thời gian tới.",
        en: "Our main products today are the agarwood cones listed on this website. New designs will be added over time.",
      },
    ],
  },
  {
    id: "commitment",
    title: { vi: "Cam kết với khách hàng", en: "Our commitment" },
    paragraphs: [
      {
        vi: "Thiên Phúc giao hàng toàn quốc, thời gian khoảng 2–5 ngày. Phí giao hàng và tổng tiền được hiển thị rõ trước khi bạn đặt.",
        en: "We deliver nationwide within Vietnam in about 2–5 days. Delivery fees and the total are shown before you order.",
      },
      {
        vi: "Bạn được đổi trả nếu sản phẩm không thơm, không giữ hương lâu, hoặc không đúng chuẩn hàng loại 1. Chi tiết xem tại chính sách đổi trả.",
        en: "You can return a product if it is not fragrant, does not hold its scent, or is not true grade-1 quality. See the returns policy for details.",
      },
      {
        vi: "Thiên Phúc hoạt động theo hình thức hộ kinh doanh đã đăng ký và có giấy chứng nhận. Hiện chúng tôi phục vụ khách trong nước và đang chuẩn bị mở rộng ra thị trường quốc tế.",
        en: "Thiên Phúc is a registered household business with a business certificate. We currently serve customers in Vietnam and are preparing to expand internationally.",
      },
    ],
  },
];

export const AUTHENTICITY_INTRO: Localized = {
  vi: "Trên thị trường có nhiều nụ trầm làm từ mùn cưa, bột gỗ tạp, trộn hương liệu tổng hợp và phẩm màu để giả mùi trầm. Loại này không chỉ kém thơm mà khói còn có thể gây cay mắt, ho và nhức đầu khi đốt trong phòng kín. Bạn có thể dựa vào các dấu hiệu dưới đây để nhận biết nụ trầm tự nhiên.",
  en: "Many cones on the market are made from sawdust or mixed wood powder, with synthetic fragrance and dye added to imitate agarwood. Besides smelling worse, their smoke can sting the eyes and cause coughing and headaches in a closed room. These signs help you recognise natural agarwood cones.",
};

export const AUTHENTICITY_CHECKS: { title: Localized; body: Localized }[] = [
  {
    title: { vi: "Màu sắc và bề mặt", en: "Colour and surface" },
    body: {
      vi: "Nụ trầm tự nhiên có màu nâu đất, nâu sẫm hoặc vàng xám, các nụ trong cùng hộp có thể đậm nhạt khác nhau một chút. Bề mặt hơi nhám, nhìn kỹ thấy hạt bột gỗ. Nụ có màu vàng tươi, đen tuyền, đỏ đậm hoặc bóng láng bất thường thường đã được nhuộm màu hoặc dùng nhiều keo công nghiệp.",
      en: "Natural cones are earthy brown, dark brown or greyish-yellow, and cones in one box may vary slightly in shade. The surface is a little rough, with visible wood grains. Bright yellow, jet-black, deep red or unusually glossy cones have often been dyed or bound with a lot of industrial glue.",
    },
  },
  {
    title: { vi: "Mùi khi chưa đốt", en: "Scent before burning" },
    body: {
      vi: "Trầm thật có mùi gỗ nhẹ, dịu, phải đưa gần mới ngửi rõ. Nếu vừa mở hộp đã thấy mùi ngọt gắt, xộc lên mũi, đó thường là hương liệu tổng hợp. Ngửi lâu loại này có thể thấy nhức đầu.",
      en: "Real agarwood has a light, soft woody scent you notice up close. A sharp, sweet smell that hits you as soon as you open the box is usually synthetic fragrance, and it can cause a headache if you smell it for long.",
    },
  },
  {
    title: { vi: "Xoa thử trên tay", en: "Rub it between your fingers" },
    body: {
      vi: "Xoa nhẹ nụ trầm giữa ngón cái và ngón trỏ. Trầm tự nhiên để lại mùi gỗ thoang thoảng trên tay. Nụ tẩm hóa chất có thể làm ngón tay bám màu vàng hoặc đen, kèm mùi hắc khó rửa sạch.",
      en: "Rub a cone gently between your thumb and finger. Natural agarwood leaves a faint woody scent on your skin. Treated cones may leave yellow or black dye on your fingers and a harsh smell that is hard to wash off.",
    },
  },
  {
    title: { vi: "Khói khi đốt", en: "The smoke" },
    body: {
      vi: "Nụ trầm tự nhiên cháy chậm, khói mỏng, bay lên nhẹ rồi tan dần, không cay mắt hay ngột ngạt. Khói dày, bốc nghi ngút, có mùi khét hoặc làm cay mắt, ho là dấu hiệu có chất trợ cháy hoặc hóa chất.",
      en: "Natural cones burn slowly with thin smoke that rises gently and fades, without stinging the eyes or feeling stuffy. Thick, billowing smoke with a burnt smell, or smoke that makes your eyes water or you cough, points to accelerants or chemicals.",
    },
  },
  {
    title: { vi: "Mùi khi đốt", en: "Scent while burning" },
    body: {
      vi: "Trầm thật cho mùi ngọt, ấm và sâu, lưu lại trong phòng một thời gian sau khi tắt. Hàng giả thường thơm gắt lúc đầu rồi tắt mùi nhanh, hoặc lẫn mùi gỗ tạp cháy.",
      en: "Real agarwood gives a sweet, warm, deep scent that stays in the room for a while after it goes out. Fakes often smell harsh at first and fade quickly, or smell of burnt scrap wood.",
    },
  },
  {
    title: { vi: "Tro sau khi cháy", en: "The ash" },
    body: {
      vi: "Tro trầm thật có màu xám trắng hoặc xám nhạt. Khi đã nguội, tro mịn, chạm nhẹ là rã thành bột. Tro đen sẫm, vón thành cục cứng hoặc bám chặt vào đĩa thường do lẫn tạp chất.",
      en: "Real agarwood ash is greyish-white or light grey. Once cool, it is fine and crumbles to powder at a touch. Dark ash that forms hard lumps or sticks to the dish usually contains fillers.",
    },
  },
  {
    title: { vi: "Giá bán", en: "The price" },
    body: {
      vi: "Bột trầm tự nhiên đắt và tốn công làm, nên nụ trầm thật không thể rẻ bất thường. Nhưng giá cao cũng không chắc là hàng thật, vì có nơi bán hàng giả giá cao để tạo lòng tin. Hãy xem giá cùng với các dấu hiệu ở trên.",
      en: "Natural agarwood powder is costly and labour-intensive, so real cones cannot be unusually cheap. A high price is no guarantee either, as some sellers price fakes high to look trustworthy. Judge the price together with the signs above.",
    },
  },
];

export const AUTHENTICITY_NOTE: Localized = {
  vi: "Nên kết hợp nhiều dấu hiệu, vì không có cách thử tại nhà nào chính xác tuyệt đối nếu không phân tích trong phòng thí nghiệm. Khi đốt thử, hãy đặt nụ trầm trên lư đồng hoặc đĩa sứ chịu nhiệt và chờ tro nguội hẳn rồi mới chạm vào. Cách chắc chắn nhất vẫn là mua ở nơi có đăng ký kinh doanh và nói rõ nguồn gốc trầm. Nếu còn băn khoăn, hãy liên hệ Thiên Phúc để được tư vấn.",
  en: "Combine several signs: no home test is fully reliable without laboratory analysis. When test-burning, place the cone on a brass burner or heat-proof ceramic dish, and wait until the ash is completely cool before touching it. The safest choice is still to buy from a registered seller who is clear about where the agarwood comes from. If you are unsure, contact Thiên Phúc for advice.",
};

export const SHOP_FAQ: { q: Localized; a: Localized; product?: boolean }[] = [
  {
    product: true,
    q: { vi: "Trầm của Thiên Phúc lấy từ đâu?", en: "Where does Thiên Phúc's agarwood come from?" },
    a: {
      vi: "Trầm được lấy từ cây dó bầu (gió bầu) trồng tự nhiên tại Huế.",
      en: "It comes from Aquilaria (dó bầu) trees grown naturally in Huế.",
    },
  },
  {
    product: true,
    q: { vi: "Nụ trầm làm bằng máy hay thủ công?", en: "Are the cones machine-made or handmade?" },
    a: {
      vi: "Máy chỉ dùng để vo viên nén thành nụ trầm. Các tác phẩm nghệ thuật và sản phẩm chạm khắc đều làm thủ công.",
      en: "Machines are used only to press the mixture into cones. Art pieces and carvings are made by hand.",
    },
  },
  {
    q: { vi: "Làm sao phân biệt trầm thật và trầm giả?", en: "How can I tell real agarwood from fake?" },
    a: {
      vi: "Hãy xem màu và bề mặt nụ, mùi trước và khi đốt, khói, tro và giá bán. Trầm thật có màu nâu gỗ, mùi dịu, khói mỏng không cay mắt, hương ngọt ấm lưu lâu và tro xám mịn. Xem mục \"Phân biệt trầm thật, giả\" trên trang Giới thiệu.",
      en: "Check the colour and surface, the scent before and while burning, the smoke, the ash and the price. Real agarwood is wood-brown, smells soft, gives thin smoke that does not sting the eyes, a warm lasting scent and fine grey ash. See the authenticity guide on our About page.",
    },
  },
  {
    product: true,
    q: { vi: "Bao lâu thì nhận được hàng?", en: "How long does delivery take?" },
    a: {
      vi: "Thiên Phúc giao hàng toàn quốc, thường mất khoảng 2–5 ngày. Phí giao được hiển thị trước khi bạn đặt.",
      en: "We deliver nationwide in Vietnam, usually in about 2–5 days. The delivery fee is shown before you order.",
    },
  },
  {
    product: true,
    q: { vi: "Khi nào tôi được đổi trả?", en: "When can I return a product?" },
    a: {
      vi: "Bạn được đổi trả nếu sản phẩm không thơm, không giữ hương lâu, hoặc không đúng chuẩn hàng loại 1. Chi tiết xem tại chính sách đổi trả.",
      en: "You can return it if it is not fragrant, does not hold its scent, or is not true grade-1 quality. See the returns policy for details.",
    },
  },
  {
    q: { vi: "Thiên Phúc có đăng ký kinh doanh không?", en: "Is Thiên Phúc a registered business?" },
    a: {
      vi: "Có. Thiên Phúc là hộ kinh doanh đã đăng ký và có giấy chứng nhận.",
      en: "Yes. Thiên Phúc is a registered household business with a business certificate.",
    },
  },
  {
    product: true,
    q: { vi: "Tôi có cần tạo tài khoản để mua không?", en: "Do I need an account to order?" },
    a: {
      vi: "Không. Bạn có thể đặt hàng mà không cần tạo tài khoản và tra cứu đơn bằng trang Tra cứu đơn hàng.",
      en: "No. You can order without an account and check your order on the order lookup page.",
    },
  },
  {
    q: { vi: "Thiên Phúc có giao hàng ra nước ngoài không?", en: "Do you ship internationally?" },
    a: {
      vi: "Hiện tại Thiên Phúc giao hàng trong nước. Giao hàng quốc tế đang nằm trong kế hoạch sắp tới.",
      en: "For now we deliver within Vietnam only. International shipping is planned.",
    },
  },
];
