// Remembers when a user last placed an order, so background jobs can stay quiet when nobody is trading.
let last = 0;

export const markActivity = () => {
  last = Date.now();
};

export const lastActivityAt = () => last;