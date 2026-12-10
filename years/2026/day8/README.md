At first, I resolved first part straightforward: build a string until its longer than password start + its length, then take substring.

Second part forced me to seek more optimal approach.
The key understanding here is every iteration don't add anything new: it just takes <u>existing</u> substring, and pushes it reversed to the end. To <b>backtrace</b> source of given letter we need to know two things:

- which iteration letter at given position was added in
- what offset of position in this iteration is

Since each iteration adds N (1, 2, 3 etc), we can calculate it by using [famously](https://en.wikipedia.org/wiki/Arithmetic_progression#History) known formula $\sum_{n=1}^{n}n = \frac {n(n + 1)} 2 = \frac {n^2 + n} 2$. If we add seed size to result, we know exactly how many items we will have and the end of N iteration.

$S = \sum_{n=1}^{n}n = a + \frac {n^2 + n} 2$

To find the number of iteration from amount of items, we need to find N from S. We also need to round it to floor to avoid floating numbers.

$n = \left\lfloor \frac{-1 + \sqrt{1 + 8(S - a)}}{2} \right\rfloor$

Offset is just difference of seek item position and nearest previous.

For each position in password, we backtrace its ancestor this way until we get to the original seed, from where we take values.
