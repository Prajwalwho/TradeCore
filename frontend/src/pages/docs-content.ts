export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] };

export type Doc = { slug: string; title: string; summary: string; blocks: Block[] };

export const DOCS: Doc[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    summary: "Create an account, confirm your email and place your first practice trade.",
    blocks: [
      { type: "p", text: "TradeCore is a paper trading app. You trade Indian (NSE) and US stocks with virtual money, at real prices that are delayed by a few minutes. No order ever goes to a real exchange." },
      { type: "h", text: "1. Create an account" },
      { type: "p", text: "Register with your email and a password of 8 to 72 characters. Every new account starts with ₹10,00,000 of virtual cash." },
      { type: "h", text: "2. Confirm your email" },
      { type: "p", text: "We send a confirmation link that works for 24 hours. You can browse without confirming, but placing orders needs a confirmed email. If the link expires or the email is missing, log in and use the Resend email button at the top of the page, and check your spam folder." },
      { type: "h", text: "3. Build a watchlist" },
      { type: "p", text: "Search for a stock on the Watchlist page and add it. A watchlist holds up to 20 stocks. Click any stock to open its trade page with a live chart, key numbers and the order form." },
      { type: "h", text: "4. Place your first order" },
      { type: "p", text: "On a stock's page choose Buy or Sell, pick Market or Limit, enter a whole number of shares and submit. Your portfolio and profit and loss update as soon as the order fills." },
    ],
  },
  {
    slug: "order-types",
    title: "Market and limit orders",
    summary: "What each order type does, and when an order fills fully, partly or not at all.",
    blocks: [
      { type: "h", text: "Market order" },
      { type: "p", text: "A market order trades right away at the best prices available in the order book." },
      { type: "ul", items: [
        "If the book has enough shares, the whole order fills.",
        "If it has fewer than you asked for, the part that could trade is kept and the rest is cancelled.",
        "If nobody is offering anything, the order is rejected and no money moves.",
        "A market buy is capped by your available cash, so you can never spend more than you have.",
      ] },
      { type: "h", text: "Limit order" },
      { type: "p", text: "A limit order sets your price. A buy limit fills at that price or lower, and a sell limit at that price or higher. If the market doesn't reach your price, the order waits in the book until it fills or you cancel it." },
      { type: "ul", items: [
        "Cash for an open buy limit is set aside, shown as used margin on your Profile, until the order fills or you cancel it.",
        "Shares in an open sell limit can't be used for another sell order at the same time.",
        "Prices must be in whole paise (a multiple of ₹0.01). Quantity must be a whole number, up to 100,000 shares per order.",
      ] },
      { type: "h", text: "No short selling" },
      { type: "p", text: "You can only sell shares you hold. Selling shares you don't own is not supported." },
    ],
  },
  {
    slug: "how-matching-works",
    title: "How order matching works",
    summary: "The order book, price-time priority, and the market maker that keeps trades flowing.",
    blocks: [
      { type: "p", text: "Every stock has its own order book: a list of buy orders (bids) and sell orders (asks). Orders from all traders go into the same book, and a custom matching engine written in C++ decides who trades with whom." },
      { type: "h", text: "Price-time priority" },
      { type: "ul", items: [
        "The highest bid and the lowest ask are matched first.",
        "At the same price, the order that arrived first fills first.",
        "A trade happens at the price of the order that was already waiting in the book, as on a real exchange.",
      ] },
      { type: "h", text: "The market maker" },
      { type: "p", text: "With few users, books would often be empty. To keep trading possible, a built-in market maker account places buy and sell quotes in every stock, at three levels each side, roughly 0.1%, 0.2% and 0.3% away from the live price. It is an automatic account, not a person, and it follows the same rules as everyone else. Your order may be matched against it, or against another trader." },
      { type: "h", text: "Safe by design" },
      { type: "p", text: "Orders are processed one at a time, so two orders can never spend the same cash. Each trade updates both traders' cash, both positions and the order status in a single database transaction, so it either happens completely or not at all." },
    ],
  },
  {
    slug: "after-market-orders",
    title: "After-market orders (AMO)",
    summary: "How to queue an order while the exchange is closed.",
    blocks: [
      { type: "p", text: "When a stock's exchange is closed, the Buy and Sell button turns into an AMO order. An AMO is queued and sent to the market when the exchange opens." },
      { type: "ul", items: [
        "NSE stocks trade 9:15 to 15:30 IST on weekdays.",
        "US stocks trade 9:30 to 16:00 New York time on weekdays.",
        "Exchange holidays are not tracked yet, so on a holiday an AMO waits for the next day the app considers open.",
      ] },
      { type: "p", text: "Cash and shares are checked at the moment the order is sent, not when you queue it. If you no longer have enough by then, the AMO fails instead of executing." },
    ],
  },
  {
    slug: "profit-and-loss",
    title: "Understanding profit and loss",
    summary: "Average cost, realized and unrealized profit, and what your Profile page shows.",
    blocks: [
      { type: "h", text: "Average cost" },
      { type: "p", text: "If you buy the same stock several times, your average cost is the total you paid divided by the number of shares. Buy 10 at ₹100 and 10 at ₹110, and your average cost is ₹105." },
      { type: "h", text: "Unrealized and realized" },
      { type: "ul", items: [
        "Unrealized P&L is the gain or loss on shares you still hold, measured against the current price. It changes all day.",
        "Realized P&L is locked in when you sell. Only sells count: each one compares your sale price with your average cost.",
        "Total P&L is realized plus unrealized.",
      ] },
      { type: "h", text: "Reading your Profile" },
      { type: "p", text: "Account value is your cash plus the current value of your shares. Held in open orders is cash set aside for open buy limit orders. Winning and losing sells count how many of your closed trades made or lost money." },
    ],
  },
  {
    slug: "prices-and-data",
    title: "Where prices come from",
    summary: "How fresh the prices are, how US stocks are converted, and what can go wrong.",
    blocks: [
      { type: "ul", items: [
        "Prices come from Yahoo Finance's free, unofficial data. They are usually a few minutes behind the real market.",
        "Prices refresh about every 15 seconds. Stocks you are looking at are refreshed first, and quieter ones less often.",
        "US stocks are converted to rupees at the live USD/INR rate, so you keep one rupee balance. The rupee price of a US stock also moves with the exchange rate, and profit and loss on US stocks includes that currency effect.",
        "When a market is closed, you see its last known price.",
        "Because the source is free and unofficial, a price can occasionally be missing or wrong.",
      ] },
      { type: "p", text: "TradeCore is for practice and learning. It is not investment advice, and results here don't prove a strategy would work with real money." },
      { type: "h", text: "Slow first load" },
      { type: "p", text: "TradeCore runs on free hosting that goes to sleep when nobody is using it. If the first page load or login is slow, wait up to a minute and try again." },
    ],
  },
  {
    slug: "faq",
    title: "Frequently asked questions",
    summary: "Quick answers to common questions.",
    blocks: [
      { type: "h", text: "Is this real money?" },
      { type: "p", text: "No. All money is virtual, and no order is ever sent to a real exchange." },
      { type: "h", text: "Does it cost anything?" },
      { type: "p", text: "No. TradeCore is free." },
      { type: "h", text: "Why do I need to confirm my email?" },
      { type: "p", text: "It keeps fake and duplicate accounts out and lets you reset your password if you forget it." },
      { type: "h", text: "Why was my market order only partly filled?" },
      { type: "p", text: "The order book didn't have enough shares at acceptable prices. The part that traded is kept and the rest is cancelled." },
      { type: "h", text: "Which stocks can I trade?" },
      { type: "p", text: "45 stocks: 31 from the NSE and 14 from US exchanges, covering banks, IT, energy, consumer, auto, materials and US tech." },
      { type: "h", text: "Can I reset my account?" },
      { type: "p", text: "Not yet." },
    ],
  },
];