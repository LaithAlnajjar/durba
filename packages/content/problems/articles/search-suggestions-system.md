## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting** - Understanding how to sort strings lexicographically to enable efficient prefix matching
- **Binary Search** - Using binary search to find the first element matching a prefix in a sorted array
- **String Manipulation** - Working with prefixes and comparing strings character by character
- **Two Pointers** - Maintaining a window of valid candidates that shrinks as the prefix grows

## 1. Brute Force

### Intuition

For each prefix of the search word, we need to find up to three products that match that prefix in lexicographical order. By sorting products first, we guarantee that the first matching products we encounter are the lexicographically smallest. We then scan through all products for each prefix, collecting up to three matches.

### Algorithm

1. Sort the products array lexicographically.
2. For each prefix length `i` from 1 to `m` (length of `searchWord`):
   - Create an empty list for current suggestions.
   - Iterate through all products and check if the first `i` characters match the current prefix.
   - Add matching products to the list until we have 3.
   - If no matches are found, fill remaining positions with empty lists and break early.
   - Append the current suggestions to the result.
3. Return the result list.

::tabs-start

```python
class Solution:
    def suggestedProducts(self, products: List[str], searchWord: str) -> List[List[str]]:
        res = []
        m = len(searchWord)
        products.sort()

        for i in range(m):
            cur = []
            for w in products:
                if len(w) <= i:
                    continue

                flag = True
                for j in range(i + 1):
                    if w[j] != searchWord[j]:
                        flag = False
                        break

                if flag:
                    cur.append(w)
                    if len(cur) == 3:
                        break

            if not cur:
                for j in range(i, m):
                    res.append([])
                break
            res.append(cur)

        return res
```

```java
public class Solution {
    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        List<List<String>> res = new ArrayList<>();
        int m = searchWord.length();
        Arrays.sort(products);

        for (int i = 0; i < m; i++) {
            List<String> cur = new ArrayList<>();
            for (String w : products) {
                if (w.length() <= i) continue;

                boolean flag = true;
                for (int j = 0; j <= i; j++) {
                    if (w.charAt(j) != searchWord.charAt(j)) {
                        flag = false;
                        break;
                    }
                }

                if (flag) {
                    cur.add(w);
                    if (cur.size() == 3) break;
                }
            }

            if (cur.isEmpty()) {
                while (i < m) {
                    res.add(new ArrayList<>());
                    i++;
                }
                break;
            }

            res.add(cur);
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} products
   * @param {string} searchWord
   * @return {string[][]}
   */
  suggestedProducts(products: string[], searchWord: string): string[][] {
    let res: string[][] = [];
    let m = searchWord.length;
    products.sort();

    for (let i = 0; i < m; i++) {
      let cur: string[] = [];
      for (let w of products) {
        if (w.length <= i) continue;

        let flag = true;
        for (let j = 0; j <= i; j++) {
          if (w[j] !== searchWord[j]) {
            flag = false;
            break;
          }
        }

        if (flag) {
          cur.push(w);
          if (cur.length === 3) break;
        }
      }

      if (cur.length === 0) {
        while (i < m) {
          res.push([]);
          i++;
        }
        break;
      }

      res.push(cur);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n + m * n)$
- Space complexity:
  - $O(n)$ or $O(1)$ space for the sorting algorithm.
  - $O(m * w)$ space for the output array.

> Where $n$ is the total number of characters in the string array $products$, $m$ is the length of the string $searchWord$, and $w$ is the average length of each word in the given string array.

## 2. Sorting + Binary Search

### Intuition

Once products are sorted, all products sharing a prefix form a contiguous block. Instead of scanning all products for each prefix, we use binary search to find where this block starts. Since the prefix grows character by character, the start position can only move forward, so we keep track of it across iterations.

### Algorithm

1. Sort the products array lexicographically.
2. Initialize `prefix` as an empty string and `start = 0`.
3. For each character in `searchWord`:
   - Append the character to `prefix`.
   - Use binary search to find the first product >= `prefix`, starting from `start`.
   - Update `start` to this position.
   - Collect up to 3 products starting from `start` that have `prefix` as their prefix.
   - Append the collected products to the result.
4. Return the result list.

::tabs-start

```python
class Solution:
    def suggestedProducts(self, products: List[str], searchWord: str) -> List[List[str]]:
        res = []
        m = len(searchWord)
        products.sort()

        prefix = []
        start = 0

        def binary_search(target, start):
            l, r = start, len(products)
            while l < r:
                mid = l + (r - l) // 2
                if products[mid] >= target:
                    r = mid
                else:
                    l = mid + 1
            return l

        for i in range(m):
            prefix.append(searchWord[i])
            start = binary_search("".join(prefix), start)

            cur = []
            for j in range(start, min(start + 3, len(products))):
                if products[j].startswith("".join(prefix)):
                    cur.append(products[j])
                else:
                    break

            res.append(cur)

        return res
```

```java
public class Solution {
    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        List<List<String>> res = new ArrayList<>();
        int m = searchWord.length();
        Arrays.sort(products);

        StringBuilder prefix = new StringBuilder();
        int start = 0;

        for (int i = 0; i < m; i++) {
            prefix.append(searchWord.charAt(i));
            start = binarySearch(products, prefix.toString(), start);

            List<String> cur = new ArrayList<>();
            for (int j = start; j < Math.min(start + 3, products.length); j++) {
                if (products[j].startsWith(prefix.toString())) {
                    cur.add(products[j]);
                } else {
                    break;
                }
            }

            res.add(cur);
        }

        return res;
    }

    private int binarySearch(String[] products, String target, int start) {
        int l = start, r = products.length;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (products[mid].compareTo(target) >= 0) {
                r = mid;
            } else {
                l = mid + 1;
            }
        }
        return l;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} products
   * @param {string} searchWord
   * @return {string[][]}
   */
  suggestedProducts(products: string[], searchWord: string): string[][] {
    let res: string[][] = [];
    let m = searchWord.length;
    products.sort();

    let prefix: string[] = [];
    let start = 0;

    for (let i = 0; i < m; i++) {
      prefix.push(searchWord[i]);
      start = this.binarySearch(products, prefix.join(''), start);

      let cur: string[] = [];
      for (let j = start; j < Math.min(start + 3, products.length); j++) {
        if (products[j].startsWith(prefix.join(''))) {
          cur.push(products[j]);
        } else {
          break;
        }
      }

      res.push(cur);
    }

    return res;
  }

  /**
   * @param {string[]} products
   * @param {string} target
   * @param {number} start
   * @return {number}
   */
  binarySearch(products: string[], target: string, start: number): number {
    let l = start,
      r = products.length;
    while (l < r) {
      let mid = Math.floor(l + (r - l) / 2);
      if (products[mid] >= target) {
        r = mid;
      } else {
        l = mid + 1;
      }
    }
    return l;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n + m * w * \log N)$
- Space complexity:
  - $O(n)$ or $O(1)$ space for the sorting algorithm.
  - $O(m * w)$ space for the output array.

> Where $n$ is the total number of characters in the string array $products$, $N$ is the size of the array $products$, $m$ is the length of the string $searchWord$, and $w$ is the average length of each word in the given string array.

## 3. Sorting + Binary Search (Built-In Function)

### Intuition

This approach is identical to the previous one, but uses built-in binary search functions provided by the language. Functions like `bisect_left` in Python or `lower_bound` in C++ handle the binary search logic, making the code cleaner and less error-prone.

### Algorithm

1. Sort the products array lexicographically.
2. Initialize `prefix` as an empty string and `start = 0`.
3. For each character in `searchWord`:
   - Append the character to `prefix`.
   - Use the built-in lower bound function to find the first product >= `prefix`.
   - Collect up to 3 products from that position that have `prefix` as their prefix.
   - Append the collected products to the result.
4. Return the result list.

::tabs-start

```python
from bisect import bisect_left

class Solution:
    def suggestedProducts(self, products: List[str], searchWord: str) -> List[List[str]]:
        res = []
        m = len(searchWord)
        products.sort()

        prefix = ""
        start = 0
        for i in range(m):
            prefix += searchWord[i]
            start = bisect_left(products, prefix, start)

            cur = []
            for j in range(start, min(start + 3, len(products))):
                if products[j].startswith(prefix):
                    cur.append(products[j])
                else:
                    break

            res.append(cur)

        return res
```

```java
public class Solution {
    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        List<List<String>> res = new ArrayList<>();
        int m = searchWord.length();
        Arrays.sort(products);

        String prefix = "";
        int start = 0;
        for (int i = 0; i < m; i++) {
            prefix += searchWord.charAt(i);
            int idx = Arrays.binarySearch(products, start, products.length, prefix);
            start = idx >= 0 ? idx : -(idx + 1);

            List<String> cur = new ArrayList<>();
            for (int j = start; j < Math.min(start + 3, products.length); j++) {
                if (products[j].startsWith(prefix)) {
                    cur.add(products[j]);
                } else {
                    break;
                }
            }

            res.add(cur);
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} products
   * @param {string} searchWord
   * @return {string[][]}
   */
  suggestedProducts(products: string[], searchWord: string): string[][] {
    // TypeScript has no built-in bisect, so lowerBound plays that role.
    const lowerBound = (arr: string[], target: string, lo: number): number => {
      let hi = arr.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (arr[mid] < target) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    };

    const res: string[][] = [];
    products.sort();

    let prefix = '';
    let start = 0;
    for (const c of searchWord) {
      prefix += c;
      start = lowerBound(products, prefix, start);

      const cur: string[] = [];
      for (let j = start; j < Math.min(start + 3, products.length); j++) {
        if (products[j].startsWith(prefix)) {
          cur.push(products[j]);
        } else {
          break;
        }
      }

      res.push(cur);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n + m * w * \log N)$
- Space complexity:
  - $O(n)$ or $O(1)$ space for the sorting algorithm.
  - $O(m * w)$ space for the output array.

> Where $n$ is the total number of characters in the string array $products$, $N$ is the size of the array $products$, $m$ is the length of the string $searchWord$, and $w$ is the average length of each word in the given string array.

## 4. Sorting + Two Pointers

### Intuition

Instead of binary searching for each prefix, we maintain a window `[l, r]` of valid products. As we process each character of the search word, we shrink the window by moving `l` forward past products that do not match at position `i`, and moving `r` backward past products that do not match. The first up to 3 products in the remaining window are our suggestions.

### Algorithm

1. Sort the products array lexicographically.
2. Initialize two pointers `l = 0` and `r = n - 1`.
3. For each index `i` from 0 to `m - 1` (each character in `searchWord`):
   - Move `l` forward while `products[l]` is too short or has the wrong character at position `i`.
   - Move `r` backward while `products[r]` is too short or has the wrong character at position `i`.
   - Collect up to 3 products from the range `[l, r]`.
   - Append the collected products to the result.
4. Return the result list.

::tabs-start

```python
class Solution:
    def suggestedProducts(self, products: List[str], searchWord: str) -> List[List[str]]:
        res = []
        products.sort()

        l, r = 0, len(products) - 1
        for i in range(len(searchWord)):
            c = searchWord[i]

            while l <= r and (len(products[l]) <= i or products[l][i] != c):
                l += 1
            while l <= r and (len(products[r]) <= i or products[r][i] != c):
                r -= 1

            res.append([])
            remain = r - l + 1
            for j in range(min(3, remain)):
                res[-1].append(products[l + j])

        return res
```

```java
public class Solution {
    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        List<List<String>> res = new ArrayList<>();
        Arrays.sort(products);

        int l = 0, r = products.length - 1;
        for (int i = 0; i < searchWord.length(); i++) {
            char c = searchWord.charAt(i);

            while (l <= r && (products[l].length() <= i || products[l].charAt(i) != c)) {
                l++;
            }
            while (l <= r && (products[r].length() <= i || products[r].charAt(i) != c)) {
                r--;
            }

            List<String> cur = new ArrayList<>();
            int remain = r - l + 1;
            for (int j = 0; j < Math.min(3, remain); j++) {
                cur.add(products[l + j]);
            }

            res.add(cur);
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} products
   * @param {string} searchWord
   * @return {string[][]}
   */
  suggestedProducts(products: string[], searchWord: string): string[][] {
    let res: string[][] = [];
    products.sort();

    let l = 0,
      r = products.length - 1;
    for (let i = 0; i < searchWord.length; i++) {
      let c = searchWord[i];

      while (l <= r && (products[l].length <= i || products[l][i] !== c)) {
        l++;
      }
      while (l <= r && (products[r].length <= i || products[r][i] !== c)) {
        r--;
      }

      let cur: string[] = [];
      let remain = r - l + 1;
      for (let j = 0; j < Math.min(3, remain); j++) {
        cur.push(products[l + j]);
      }

      res.push(cur);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n + m * w + N)$
- Space complexity:
  - $O(n)$ or $O(1)$ space for the sorting algorithm.
  - $O(m * w)$ space for the output array.

> Where $n$ is the total number of characters in the string array $products$, $N$ is the size of the array $products$, $m$ is the length of the string $searchWord$, and $w$ is the average length of each word in the given string array.

## Common Pitfalls

### Forgetting to Sort Products First

The problem requires returning suggestions in lexicographical order. A common mistake is attempting to find matches without first sorting the products array. Without sorting, you cannot guarantee that the first three matching products are the lexicographically smallest ones.

### Not Handling Short Products Correctly

When checking if a product matches the current prefix, you must verify that the product is long enough to contain the prefix. Accessing `product[i]` when `product.length <= i` causes an index out of bounds error. Always check the product length before comparing characters at a given position.

### Inefficient Prefix Matching

Rebuilding or recomputing the prefix string from scratch for each character of the search word leads to unnecessary overhead. Instead, incrementally build the prefix by appending one character at a time, and reuse the previous search position since matching products form a contiguous block in the sorted array.
