import type { Block } from "./docs-content";

export type Post = {
  slug: string;
  title: string;
  summary: string;
  author: string;
  date: string; // YYYY-MM-DD
  tag: string;
  blocks: Block[];
};

// Newest first. To publish a new post, add an object at the top of this list.
export const POSTS: Post[] = [
  {
    slug: "what-is-a-breakout-trade-a-beginner-s-guide-to-practising-it",
    title: "What is a breakout trade? A beginner's guide to practising it",
    summary: "How breakout trading works, why many breakouts fail, and how to test the idea safely with virtual money.",
    author: "TradeCore",
    date: "2026-12-05",
    tag: "Learn",
    blocks: [
      {"type":"p","text":"A breakout happens when a stock's price moves above a level where it has repeatedly stalled, or below a level where it has repeatedly bounced. Traders call the upper level resistance and the lower level support. A breakout trader tries to join the move right after the price pushes through one of them."},
      {"type":"h","text":"The idea behind it"},
      {"type":"p","text":"If a price keeps stopping at the same level, many sellers are waiting there. When the price finally passes it, those sellers have been absorbed, and buyers who were waiting for confirmation may rush in. The hope is that the price keeps moving in the same direction for a while."},
      {"type":"h","text":"What traders look at"},
      {"type":"ul","items":["A clear level that the price has touched several times, not a level drawn after the fact.","Volume. A breakout on much higher trading volume than usual is considered more convincing than one on thin volume.","A closing price beyond the level, not just a brief spike through it.","A plan written before the trade: where you would exit if you are wrong, and where you would take profit if you are right."]},
      {"type":"h","text":"An example with invented numbers"},
      {"type":"p","text":"Imagine a made-up stock that has failed three times to close above ₹100. One day it closes at ₹102 on heavy volume. A breakout trader might buy near ₹102, decide to exit if it falls back to about ₹100 (the failed breakout), and decide in advance where to take profit. The numbers are only for illustration. They are not a prediction or a recommendation."},
      {"type":"h","text":"Why many breakouts fail"},
      {"type":"p","text":"Prices often poke above a level and then fall straight back. These false breakouts are common, especially on quiet volume or just before important news. This is why a stop-loss plan matters more than the entry."},
      {"type":"h","text":"How to practise it in TradeCore"},
      {"type":"ul","items":["Pick a stock from your watchlist and open its chart. Mark the levels where the price has stalled.","Write down your entry, your exit if you are wrong, and your target before you click anything.","Use a limit order if you want to control your entry price.","Look at your Profile page afterwards. Count how many of your breakouts worked and how many failed."]},
      {"type":"p","text":"Paper trading hides some real-world costs: real orders can fill at worse prices in fast markets, and real money feels very different. This article is for learning only. It is not investment advice, and it does not recommend any stock."},
    ],
  },
  {
    slug: "how-tradecore-matches-orders",
    title: "How TradeCore matches orders: a look under the hood",
    summary: "A custom C++ matching engine, one order at a time, and a database that never loses a trade.",
    author: "Prajwal Singh",
    date: "2026-12-04",
    tag: "Behind the scenes",
    blocks: [
      { type: "p", text: "Most paper trading apps only fake your trades: you click buy and the app gives you shares at the current price. TradeCore works differently. Every order goes into a real order book and is matched against other orders. Here is how that works." },
      { type: "h", text: "The matching engine" },
      { type: "p", text: "The engine is a separate program written in C++. The web server starts it as a child process and talks to it by sending one line of JSON per command and reading JSON lines back. Keeping matching in its own small program makes it easy to test: it has 37 automated unit tests that check things like which order fills first and what happens with partial fills." },
      { type: "h", text: "Price-time priority" },
      { type: "p", text: "Each stock has a book of bids and asks. The best price always trades first, and among orders at the same price the earliest one wins. A trade happens at the price of the order that was already waiting, the same rule real exchanges use." },
      { type: "h", text: "One order at a time" },
      { type: "p", text: "Before an order reaches the engine, the server checks that you have enough cash or shares. If two orders could run that check at the same moment, both might pass using the same money. So the server puts every order in a single queue and finishes one completely before starting the next. That makes it slower than a real exchange on purpose: in my own benchmark the engine alone handled about 38,000 orders per second, while the full path including the database handled about 70. For a practice app, being correct matters more than being fast." },
      { type: "h", text: "The database is the source of truth" },
      { type: "ul", items: [
        "Every order is saved to Postgres before it reaches the engine.",
        "Each trade updates both traders' cash, both positions and the order status in one database transaction, so it happens completely or not at all.",
        "All money is stored as whole paise, never as decimals, so rounding errors can't create or destroy money.",
        "The engine keeps its order book only in memory. If the server restarts, the open limit orders are read from the database and replayed into a fresh engine, rebuilding the same book.",
      ] },
      { type: "h", text: "Why there is a market maker" },
      { type: "p", text: "A real order book needs people on both sides. With few users, many books would be empty and your market order would have nobody to trade with. So an automatic market maker account places buy and sell quotes in every stock around the live price. It follows the same rules as everyone else, and total cash across all accounts never changes." },
      { type: "p", text: "The whole project is open on GitHub if you want to read the code." },
    ],
  },
  {
    slug: "market-vs-limit-orders",
    title: "Market order vs limit order: which should a beginner use?",
    summary: "The difference in plain words, with a worked example and how it behaves in TradeCore.",
    author: "TradeCore",
    date: "2026-12-04",
    tag: "Learn",
    blocks: [
      { type: "p", text: "Every trade starts with a choice: do you want it done right now, or at a price you choose? That is the whole difference between market and limit orders." },
      { type: "h", text: "Market order: speed over price" },
      { type: "p", text: "A market order says: buy or sell now at the best price available. You almost always get your shares, but you don't control the exact price. When a stock is busy and moves fast, the price you get can differ from the one you saw." },
      { type: "h", text: "Limit order: price over speed" },
      { type: "p", text: "A limit order says: buy no higher than this price, or sell no lower than this price. You control the price, but the order only fills if the market reaches it." },
      { type: "h", text: "A worked example" },
      { type: "p", text: "A stock shows a best bid of ₹99.90 and a best ask of ₹100.10. The gap between them is the spread." },
      { type: "ul", items: [
        "A market buy pays the ask, ₹100.10. A market sell receives the bid, ₹99.90. Buying and selling straight away costs you the spread.",
        "A limit buy at ₹99.95 waits in the book. If a seller accepts it, you pay less than the ask. If the price never comes down, you never buy.",
      ] },
      { type: "h", text: "How to choose" },
      { type: "ul", items: [
        "Use a market order when getting in or out right now matters more than a small price difference.",
        "Use a limit order when you have a price in mind, or the stock trades thinly and the spread is wide.",
        "Whichever you pick, decide it before you click, not after.",
      ] },
      { type: "h", text: "In TradeCore" },
      { type: "p", text: "A market order fills against whatever is in the order book. If there isn't enough, the part that could trade is kept and the rest is cancelled. A limit order that doesn't fill stays open, and its cash is set aside until it fills or you cancel it. You can watch this on a stock's page: open orders show how much has filled so far." },
      { type: "p", text: "This article is for learning only. It is not investment advice." },
    ],
  },
  {
    slug: "beginner-mistakes",
    title: "Seven common beginner mistakes, and how paper trading helps you catch them",
    summary: "Practising with virtual money is the cheapest place to make these mistakes.",
    author: "TradeCore",
    date: "2026-12-04",
    tag: "Learn",
    blocks: [
      { type: "p", text: "Most beginners make the same handful of mistakes. The good news is that paper trading lets you make them for free. Here are seven to watch for." },
      { type: "h", text: "1. Trading without a plan" },
      { type: "p", text: "Before you buy, write down why you are buying and when you would sell, whether the stock goes up or down. Without that, every move feels like an emergency." },
      { type: "h", text: "2. Putting everything in one stock" },
      { type: "p", text: "One bad day in a single stock can erase weeks of progress. Try splitting your virtual cash across several stocks and compare the results." },
      { type: "h", text: "3. Ignoring the spread" },
      { type: "p", text: "Buying at the ask and selling at the bid straight away loses the spread every time. Frequent in-and-out trades quietly add up." },
      { type: "h", text: "4. Mixing up realized and unrealized profit" },
      { type: "p", text: "A profit on a stock you still hold can disappear. Only a sale locks it in. Keep an eye on both numbers on your Profile page." },
      { type: "h", text: "5. Trading too often" },
      { type: "p", text: "Watching prices all day makes every small move feel important. Count how many trades you made in a week and what they did to your result." },
      { type: "h", text: "6. Always using market orders" },
      { type: "p", text: "Market orders are quick, but you pay whatever the book offers. Practise limit orders and see when they fill and when they don't." },
      { type: "h", text: "7. Treating practice results as proof" },
      { type: "p", text: "Paper trading hides some things: real orders can fill at worse prices in fast markets, large orders move prices, and real money feels very different. Use practice to learn how markets work, not to prove a strategy." },
      { type: "p", text: "Made a mistake worth sharing? We publish beginners' stories. See the Write for us box on the blog page. This article is for learning only and is not investment advice." },
    ],
  },
];