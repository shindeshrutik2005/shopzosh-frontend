/* eslint-disable */
/*
 * Zoshie — Simplified ShopZosh FAQ Knowledge Base (20 Intents)
 * Preserves full Step 17 master JSON (Zoshie_Knowledge_Base.json) and backups/step17/.
 * Every answer & navigation path reflects verified functionality in ShopZosh
 * (D:\Project\ecommerce) and ecommerce-backend.
 */
(function (global) {
  "use strict";

  var ZOSHIE_KNOWLEDGE_BASE = {
    welcomeMessage: "Hi there! \uD83D\uDC4B I'm Zoshie, your ShopZosh assistant. Pick a category below or type any ShopZosh FAQ question.",
    fallback: "Sorry, I can help with questions about ShopZosh orders, Try & Buy, products, payments, returns, accounts, and support. Please choose a category below or try rephrasing your question.",
    quickActions: [
      {
        id: "trackOrder",
        label: "Track My Order",
        category: "order",
        response: "Here are the frequently asked questions about ShopZosh orders:",
        faqIds: ["faq_order_place", "faq_order_track", "faq_order_cancel", "faq_order_delivery"]
      },
      {
        id: "tryAndBuy",
        label: "Try & Buy",
        category: "trial",
        response: "Here are the frequently asked questions about Try & Buy:",
        faqIds: ["faq_trial_what", "faq_trial_book", "faq_trial_cost", "faq_trial_limit", "faq_trial_cancel", "faq_trial_status"]
      },
      {
        id: "productsShopping",
        label: "Products & Shopping",
        category: "products",
        response: "Here are the frequently asked questions about browsing and shopping:",
        faqIds: ["faq_products_search", "faq_products_sizes", "faq_products_cart_wishlist"]
      },
      {
        id: "paymentHelp",
        label: "Payment Help",
        category: "payment",
        response: "Here are the frequently asked questions about payments:",
        faqIds: ["faq_payment_methods", "faq_payment_failed", "faq_payment_deducted"]
      },
      {
        id: "returnsRefunds",
        label: "Returns & Refunds",
        category: "returns",
        response: "Here is the current information on Returns & Refunds:",
        faqIds: ["faq_returns_refunds"]
      },
      {
        id: "myAccount",
        label: "My Account",
        category: "account",
        response: "Here are the frequently asked questions about your ShopZosh account:",
        faqIds: ["faq_account_auth", "faq_account_profile"]
      },
      {
        id: "customerSupport",
        label: "Customer Support",
        category: "support",
        response: "Here is the current information on ShopZosh Customer Support:",
        faqIds: ["faq_support_contact"]
      }
    ],
    intents: [
      // === 1. Orders (4) ===
      {
        id: "faq_order_place",
        category: "order",
        question: "How can I place an order?",
        answer: "Open any product page, select an available size, and click Add to Cart. Next, open your Cart, click Checkout, sign in if prompted, add or select a delivery address, review the Order Summary, and complete payment through Razorpay.",
        links: [
          { label: "Cart", path: "/cart" },
          { label: "Checkout", path: "/checkout" }
        ],
        keywords: [
          "How can I place an order?",
          "how to place an order",
          "how do i buy a product",
          "buy clothes at checkout",
          "how to order clothes on shopzosh",
          "order placement steps",
          "how does checkout work",
          "order kaise kare",
          "order kasa karaycha",
          "wana buy item hw to order",
          "how to shop online here"
        ]
      },
      {
        id: "faq_order_track",
        category: "order",
        question: "How can I track my order?",
        answer: "Sign in to your ShopZosh account and open My Orders, then select an order to view its live status tracker (Pending, Placed, Confirmed, Shipped, Out for Delivery, Delivered, or Cancelled).",
        links: [
          { label: "My Orders", path: "/account/order" }
        ],
        keywords: [
          "How can I track my order?",
          "where is my order",
          "track my parcel",
          "check order status",
          "where is my shipment",
          "whrz my ordr",
          "cn u trak ma parcel",
          "mera order kaha hai",
          "order kaha pahucha",
          "majha order kuthe ahe",
          "view previous orders",
          "order history"
        ]
      },
      {
        id: "faq_order_cancel",
        category: "order",
        question: "How can I cancel my order?",
        answer: "Open My Orders and select the order you want to cancel, then click Cancel Order. Orders can only be cancelled before shipping (while status is Pending, Placed, or Confirmed). Orders already Shipped, Out for Delivery, or Delivered cannot be cancelled.",
        links: [
          { label: "My Orders", path: "/account/order" }
        ],
        keywords: [
          "How can I cancel my order?",
          "cancel my order",
          "how to stop my order before shipping",
          "cn i cncl my ordr",
          "cancel pending order",
          "order cancel kaise kare",
          "order cancel kasa karaycha",
          "stop dispatched order",
          "can i cancel after shipped"
        ]
      },
      {
        id: "faq_order_delivery",
        category: "order",
        question: "When will my order be delivered?",
        answer: "ShopZosh does not show a fixed estimated delivery date before delivery, and delivery timelines are listed as not yet configured on Shipping Information. You can follow your order's current stage anytime in My Orders.",
        links: [
          { label: "My Orders", path: "/account/order" },
          { label: "Shipping Info", path: "/information/shipping" }
        ],
        keywords: [
          "When will my order be delivered?",
          "when will my order arrive",
          "delivery time",
          "estimated delivery date",
          "order shipped but not delivered",
          "ordr shippd bt nt delivrd",
          "package delayed",
          "wen wil my ordr rech me",
          "mera parcel abhi tk nhi aya",
          "order kab tak ayega",
          "parcel kadhi yenar",
          "majha order ajun ala nahi"
        ]
      },

      // === 2. Try & Buy (6) ===
      {
        id: "faq_trial_what",
        category: "trial",
        question: "What is Try & Buy?",
        answer: "Try & Buy lets you add products into your Try Bag in groups of 5 items and book an at-home trial for a \u20B950 booking fee before deciding which clothes to buy.",
        links: [
          { label: "Try Bag", path: "/try-and-buy" },
          { label: "My Trials", path: "/my-trials" }
        ],
        keywords: [
          "What is Try & Buy?",
          "what is try and buy",
          "how does try and buy work",
          "explain home trial service",
          "wht iz try n byu",
          "can i try clothes at home before buying",
          "home trial meaning",
          "try at home"
        ]
      },
      {
        id: "faq_trial_book",
        category: "trial",
        question: "How can I book a Try & Buy trial?",
        answer: "Sign in, select an available size on any product page, and click Add to Try Bag until you have 5 items in a group. Then open Try Bag, click Checkout on that group, enter your delivery address, and pay the \u20B950 booking fee via Razorpay.",
        links: [
          { label: "Try Bag", path: "/try-and-buy" }
        ],
        keywords: [
          "How can I book a Try & Buy trial?",
          "book try and buy",
          "how to schedule home trial",
          "add to try bag and checkout",
          "try nd buy bookng kese kru",
          "hw to bok home triel",
          "try and buy booking kaise kare",
          "ghar pe kapde try karne book kaise kare",
          "try and buy kasa book karaycha"
        ]
      },
      {
        id: "faq_trial_cost",
        category: "trial",
        question: "How much does Try & Buy cost?",
        answer: "Each Try & Buy booking costs a \u20B950 booking fee per group of 5 products, paid during Trial Checkout. Individual garment purchase prices are separate.",
        links: [
          { label: "Try Bag", path: "/try-and-buy" }
        ],
        keywords: [
          "How much does Try & Buy cost?",
          "what is the trial fee",
          "try and buy price",
          "trial booking charges",
          "hw mch for home triel",
          "50 rupees trial fee",
          "trial charge kitna hai",
          "try and buy ka charge kitna lagta hai"
        ]
      },
      {
        id: "faq_trial_limit",
        category: "trial",
        question: "How many products can I try at home?",
        answer: "Each Try & Buy booking requires 5 products in one group. You can organize additional items into separate 5-product groups inside your Try Bag.",
        links: [
          { label: "Try Bag", path: "/try-and-buy" }
        ],
        keywords: [
          "How many products can I try at home?",
          "maximum products in try bag",
          "trial product limit",
          "can i try 5 items at home",
          "cn i try 5 prodcts at home",
          "try buy me kitne items le skte h",
          "kitne kapde try kar sakte",
          "trial sathi kiti kapde gheta yetat"
        ]
      },
      {
        id: "faq_trial_cancel",
        category: "trial",
        question: "How can I cancel my trial booking?",
        answer: "Sign in and open My Trials, then click Cancel Trial next to the booking. Trial bookings can only be cancelled while their status is Booked (before dispatch).",
        links: [
          { label: "My Trials", path: "/my-trials" }
        ],
        keywords: [
          "How can I cancel my trial booking?",
          "cancel my trial",
          "cancel try and buy booking",
          "can i cncl my try n buy",
          "trial booking cancel kaise kare",
          "remove trial appointment",
          "will trial booking be cancelled"
        ]
      },
      {
        id: "faq_trial_status",
        category: "trial",
        question: "How can I check my Try & Buy booking status?",
        answer: "Sign in and open My Trials to expand any booking and see its tracking timeline (Booked, Out for Trial, Completed, or Cancelled) and items. Note: buying items online in the storefront uses Product Page -> Add to Cart -> Checkout rather than an in-page button inside My Trials.",
        links: [
          { label: "My Trials", path: "/my-trials" },
          { label: "Try Bag", path: "/try-and-buy" }
        ],
        keywords: [
          "How can I check my Try & Buy booking status?",
          "where is my trial booking",
          "track my home trial",
          "trial booking status",
          "whr is my triel bookng",
          "how can i purchase products after my trial",
          "how to buy clothes after trial",
          "keep liked trial items"
        ]
      },

      // === 3. Products & Shopping (3) ===
      {
        id: "faq_products_search",
        category: "products",
        question: "How can I search for products?",
        answer: "Use the Search bar in the top navigation bar or open the Men and Women category menus. On the Search and category pages, you can filter items by colour, size, price range, discount, and stock status.",
        links: [
          { label: "Search Products", path: "/search" },
          { label: "Women Dresses", path: "/women/clothing/dresses" },
          { label: "Men Shirts", path: "/men/clothing/mens_shirt" }
        ],
        keywords: [
          "How can I search for products?",
          "search for clothes",
          "browse men and women categories",
          "filter products by price discount colour",
          "find dresses jeans shirts kurtas sarees",
          "show budget clothes under 500",
          "koi sasti dress dikhao",
          "ny discnt on mens shrt",
          "mala black jeans pahije",
          "swasta dresses dakhva"
        ]
      },
      {
        id: "faq_products_sizes",
        category: "products",
        question: "How can I check product sizes and availability?",
        answer: "Open any product page to see all listed sizes and whether the selected size is in stock. You can also use the size and stock filters on the Search and category pages.",
        links: [
          { label: "Search Products", path: "/search" }
        ],
        keywords: [
          "How can I check product sizes and availability?",
          "is this item in stock",
          "check available sizes",
          "size availability",
          "is size m available",
          "xl size avlbl kya",
          "shooes avilable in siz 9",
          "product stock check",
          "out of stock item"
        ]
      },
      {
        id: "faq_products_cart_wishlist",
        category: "products",
        question: "How can I add products to my cart or wishlist?",
        answer: "On any product card or product page, click the heart icon to save or remove an item in your Wishlist (saved in your browser). To add an item to your Cart, sign in, pick an available size on the product page, and click Add to Cart.",
        links: [
          { label: "Cart", path: "/cart" },
          { label: "Wishlist", path: "/wishlist" }
        ],
        keywords: [
          "How can I add products to my cart or wishlist?",
          "add item to cart",
          "save product to wishlist",
          "how to bookmark items for later",
          "save dress for later",
          "where is my shopping bag",
          "my cart and wishlist",
          "add to bag"
        ]
      },

      // === 4. Payments (3) ===
      {
        id: "faq_payment_methods",
        category: "payment",
        question: "What payment methods are available?",
        answer: "Online payments on ShopZosh are processed via Razorpay payment links during Checkout and Trial Checkout. All supported payment options are shown inside the Razorpay page; Cash on Delivery is not configured in the backend.",
        links: [
          { label: "Go to Checkout", path: "/checkout" }
        ],
        keywords: [
          "What payment methods are available?",
          "payment options supported",
          "can i pay by upi or card",
          "is cash on delivery available",
          "cod avlbl",
          "upi se pay kr skte h kya",
          "how can i pay",
          "razorpay checkout options"
        ]
      },
      {
        id: "faq_payment_failed",
        category: "payment",
        question: "What should I do if my payment fails?",
        answer: "Do not immediately pay a second time. First open My Orders or My Trials to check whether your booking or order status changed to Placed/Booked. Retry payment only if the order still shows Pending.",
        links: [
          { label: "My Orders", path: "/account/order" },
          { label: "My Trials", path: "/my-trials" }
        ],
        keywords: [
          "What should I do if my payment fails?",
          "payment failed",
          "payment not working",
          "paymnt lnk nt wrkng",
          "pyment stuckkk help",
          "checkout payment error",
          "payment NOT sucessful",
          "transaction failed"
        ]
      },
      {
        id: "faq_payment_deducted",
        category: "payment",
        question: "What if money is deducted but my order is not confirmed?",
        answer: "Wait a moment and inspect My Orders or My Trials to see if payment status updated to Paid. Keep your Razorpay payment reference if it stays Pending/Failed and check Customer Support notices before attempting another payment.",
        links: [
          { label: "My Orders", path: "/account/order" },
          { label: "My Trials", path: "/my-trials" },
          { label: "Support Notices", path: "/information/support" }
        ],
        keywords: [
          "What if money is deducted but my order is not confirmed?",
          "money debited without order confirmation",
          "payment failed but money deducted",
          "charged twice for same order",
          "pymnt faild bt mony dedctd",
          "mony gone frm bank no cnfirmation",
          "paisa kt gya bt ordr nhi hua",
          "paise gele pan order confirm nahi",
          "i got chrgd 2 tymes"
        ]
      },

      // === 5. Returns & Refunds (1) ===
      {
        id: "faq_returns_refunds",
        category: "returns",
        question: "Are returns and refunds currently supported?",
        answer: "ShopZosh has not published a regular return or refund policy or an online return workflow yet (see Return & Refund Policy). Before dispatch, you can cancel unshipped orders in My Orders or Booked trial bookings in My Trials.",
        links: [
          { label: "Return & Refund Info", path: "/information/returns" },
          { label: "My Orders", path: "/account/order" },
          { label: "My Trials", path: "/my-trials" }
        ],
        keywords: [
          "Are returns and refunds currently supported?",
          "how can i return a product or request a refund",
          "return policy",
          "how to return an item",
          "where is my refund",
          "exchange item",
          "damaged product received",
          "hw cn i retrn dis item",
          "i havnt recivd my refnd",
          "refnd kb ayega",
          "mala refund ajun milala nahi",
          "cn i rturn worn cloths"
        ]
      },

      // === 6. My Account (2) ===
      {
        id: "faq_account_auth",
        category: "account",
        question: "How can I create an account or log in?",
        answer: "Click the Account icon in the top-right navigation bar to open the Sign In or Register window. Create an account using your first name, last name, email, mobile number, and password, or sign in to access Cart, My Orders, Profile, and Try & Buy.",
        links: [
          { label: "My Profile", path: "/account/profile" }
        ],
        keywords: [
          "How can I create an account or log in?",
          "how to register or sign up",
          "how do i sign in",
          "cannot login to my account",
          "forgot password",
          "hw to creat accnt",
          "cnt logn to ma acct",
          "frgt my paswrd",
          "mera acount open nhi hora"
        ]
      },
      {
        id: "faq_account_profile",
        category: "account",
        question: "How can I view my account profile and delivery addresses?",
        answer: "Click the top-right account avatar and open Profile to view your name, email, and account type. Self-service profile, email, phone, or password editing is not available yet; delivery addresses are entered and saved during Checkout.",
        links: [
          { label: "My Profile", path: "/account/profile" },
          { label: "Checkout", path: "/checkout" }
        ],
        keywords: [
          "How can I view my account profile and delivery addresses?",
          "how can i update my account details",
          "change email or phone number",
          "view my profile details",
          "where are my saved addresses",
          "email id chnge krna h",
          "mob no updte kese kru",
          "account settings"
        ]
      },

      // === 7. Customer Support (1) ===
      {
        id: "faq_support_contact",
        category: "support",
        question: "How can I contact customer support?",
        answer: "Official customer care phone numbers and email addresses have not been published on ShopZosh yet. Check the Customer Support and Contact Us notice pages for updates, or check My Orders and My Trials directly.",
        links: [
          { label: "Customer Support", path: "/information/support" },
          { label: "Contact Us", path: "/information/contact-us" },
          { label: "My Orders", path: "/account/order" }
        ],
        keywords: [
          "How can I contact customer support?",
          "customer care number and email",
          "talk to support agent",
          "file a complaint",
          "website issue help",
          "cn i tlk to real prson",
          "ur servce is vry bad wana compln",
          "customer care se baat krni h",
          "mujhe complaint krni h",
          "help me"
        ]
      }
    ]
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ZOSHIE_KNOWLEDGE_BASE;
  }
  global.ZOSHIE_KNOWLEDGE_BASE = ZOSHIE_KNOWLEDGE_BASE;
})(typeof window !== "undefined" ? window : globalThis);
