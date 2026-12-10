## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Roman Numeral System** - Understanding symbols (I, V, X, L, C, D, M) and subtractive notation (IV, IX, etc.)
- **Greedy Algorithm** - Processing values from largest to smallest to build optimal solutions
- **Modular Arithmetic** - Using division and modulo to extract digits from numbers

## 1. Math - I

### Intuition

Roman numerals are built by combining symbols that represent specific values. The key insight is to process values from largest to smallest, repeatedly subtracting the largest possible value and appending its symbol. We include the subtractive combinations (like IV for 4, IX for 9) in our value list to handle them naturally.

### Algorithm

1. Create a list of symbol-value pairs in ascending order, including subtractive forms (IV, IX, XL, XC, CD, CM).
2. Iterate through the list from largest to smallest value.
3. For each pair, divide the remaining number by the value to get the `count`.
4. Append the symbol `count` times to the result and update the number using modulo.
5. Return the resulting Roman numeral string.

::tabs-start

```python
class Solution:
    def intToRoman(self, num: int) -> str:
        symList = [
            ["I", 1], ["IV", 4], ["V", 5], ["IX", 9],
            ["X", 10], ["XL", 40], ["L", 50], ["XC", 90],
            ["C", 100], ["CD", 400], ["D", 500], ["CM", 900],
            ["M", 1000]
        ]

        res = ""
        for sym, val in reversed(symList):
            count = num // val
            if count:
                res += sym * count
                num %= val

        return res
```

```java
public class Solution {
    public String intToRoman(int num) {
        String[][] symList = {
            {"I", "1"}, {"IV", "4"}, {"V", "5"}, {"IX", "9"},
            {"X", "10"}, {"XL", "40"}, {"L", "50"}, {"XC", "90"},
            {"C", "100"}, {"CD", "400"}, {"D", "500"}, {"CM", "900"},
            {"M", "1000"}
        };

        StringBuilder res = new StringBuilder();
        for (int i = symList.length - 1; i >= 0; i--) {
            String sym = symList[i][0];
            int val = Integer.parseInt(symList[i][1]);
            int count = num / val;
            if (count > 0) {
                res.append(sym.repeat(count));
                num %= val;
            }
        }

        return res.toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} num
   * @return {string}
   */
  intToRoman(num: number): string {
    const symList: [string, number][] = [
      ['I', 1],
      ['IV', 4],
      ['V', 5],
      ['IX', 9],
      ['X', 10],
      ['XL', 40],
      ['L', 50],
      ['XC', 90],
      ['C', 100],
      ['CD', 400],
      ['D', 500],
      ['CM', 900],
      ['M', 1000],
    ];

    let res = '';
    for (let i = symList.length - 1; i >= 0; i--) {
      const [sym, val] = symList[i];
      let count = Math.floor(num / val);
      if (count > 0) {
        res += sym.repeat(count);
        num %= val;
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$
- Space complexity: $O(1)$

## 2. Math - II

### Intuition

Since the input is constrained to 1-3999, we can precompute all possible Roman representations for each digit place (ones, tens, hundreds, thousands). Then we simply look up each digit and concatenate the results. This trades space for simplicity and speed.

### Algorithm

1. Create four arrays containing Roman representations for:
   - Thousands: "", "M", "MM", "MMM"
   - Hundreds: "", "C", "CC", ... "CM"
   - Tens: "", "X", "XX", ... "XC"
   - Ones: "", "I", "II", ... "IX"
2. Extract each digit using division and modulo.
3. Look up the corresponding string from each array.
4. Concatenate and return the result.

::tabs-start

```python
class Solution:
    def intToRoman(self, num: int) -> str:
        thousands = ["", "M", "MM", "MMM"]
        hundreds = ["", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"]
        tens = ["", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"]
        ones = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"]

        return (
            thousands[num // 1000] +
            hundreds[(num % 1000) // 100] +
            tens[(num % 100) // 10] +
            ones[num % 10]
        )
```

```java
public class Solution {
    public String intToRoman(int num) {
        String[] thousands = {"", "M", "MM", "MMM"};
        String[] hundreds = {"", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"};
        String[] tens = {"", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"};
        String[] ones = {"", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"};

        return thousands[num / 1000] +
               hundreds[(num % 1000) / 100] +
               tens[(num % 100) / 10] +
               ones[num % 10];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} num
   * @return {string}
   */
  intToRoman(num: number): string {
    const thousands = ['', 'M', 'MM', 'MMM'];
    const hundreds = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'];
    const tens = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'];
    const ones = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

    return (
      thousands[Math.floor(num / 1000)] +
      hundreds[Math.floor((num % 1000) / 100)] +
      tens[Math.floor((num % 100) / 10)] +
      ones[num % 10]
    );
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$
- Space complexity: $O(1)$

## Common Pitfalls

### Missing Subtractive Combinations

Roman numerals use subtractive notation for 4, 9, 40, 90, 400, and 900 (IV, IX, XL, XC, CD, CM). A common mistake is only including the basic symbols (I, V, X, L, C, D, M) and trying to handle subtractive cases with complex conditional logic. The cleanest solution includes all 13 symbol-value pairs in your lookup table from the start.

### Processing Values in Wrong Order

When building the Roman numeral string, you must process values from largest to smallest. Starting with smaller values or processing in random order will produce incorrect results. For example, processing 1994 by handling ones before thousands would give an invalid representation.

### Incorrect Division and Modulo Logic

When computing how many times a symbol should appear, some implementations confuse the division and modulo operations. You need integer division to get the count of symbols, then modulo to get the remaining value. Mixing these up or forgetting to update the remaining number after each step leads to wrong outputs or infinite loops.
