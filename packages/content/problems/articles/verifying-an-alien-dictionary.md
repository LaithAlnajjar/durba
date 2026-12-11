## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - Used to map alien characters to their index positions for O(1) lookups
- **Custom Comparators** - Defining custom sorting logic to compare strings based on non-standard ordering
- **String Comparison** - Comparing strings character by character, including handling prefix cases

## 1. Sorting

### Intuition

If the words are sorted according to the alien dictionary order, they should remain in the same order after sorting. The key insight is that we can create a mapping from each character to its position in the alien alphabet, then use this mapping to define a custom comparator for sorting.

### Algorithm

1. Create a mapping from each character to its index position in the `order` string.
2. Define a comparison function that compares two words character by character using the alien order indices.
3. For characters that differ, the word with the smaller index character comes first.
4. If all compared characters are equal, the shorter word comes first.
5. Sort a copy of the `words` array using this custom comparator.
6. Compare the sorted array with the original array and return `true` if they are identical.

::tabs-start

```python
class Solution:
    def isAlienSorted(self, words: List[str], order: str) -> bool:
        order_index = {c: i for i, c in enumerate(order)}

        def compare(word):
            return [order_index[c] for c in word]

        return words == sorted(words, key=compare)
```

```java
public class Solution {
    public boolean isAlienSorted(String[] words, String order) {
        int[] orderIndex = new int[26];
        for (int i = 0; i < order.length(); i++)
            orderIndex[order.charAt(i) - 'a'] = i;

        Comparator<String> compare = (w1, w2) -> {
            for (int i = 0; i < Math.min(w1.length(), w2.length()); i++) {
                if (w1.charAt(i) != w2.charAt(i))
                    return orderIndex[w1.charAt(i) - 'a'] - orderIndex[w2.charAt(i) - 'a'];
            }
            return w1.length() - w2.length();
        };

        String[] sortedWords = words.clone();
        Arrays.sort(sortedWords, compare);
        return Arrays.equals(words, sortedWords);
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} words
   * @param {string} order
   * @return {boolean}
   */
  isAlienSorted(words: string[], order: string): boolean {
    let orderIndex: number[] = new Array(26).fill(0);
    for (let i = 0; i < order.length; i++) {
      orderIndex[order.charCodeAt(i) - 97] = i;
    }

    const compare = (w1: string, w2: string): number => {
      for (let i = 0; i < Math.min(w1.length, w2.length); i++) {
        if (w1[i] !== w2[i]) {
          return orderIndex[w1.charCodeAt(i) - 97] - orderIndex[w2.charCodeAt(i) - 97];
        }
      }
      return w1.length - w2.length;
    };

    let sortedWords = [...words].sort(compare);
    return words.join() === sortedWords.join();
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(n * m\log n)$
  - $O(n * m)$ in C++, since `is_sorted` compares adjacent words directly without sorting the array.
- Space complexity:
  - $O(n * m)$
  - $O(1)$ in C++.

> Where $n$ is the number of words and $m$ is the average length of a word.

## 2. Comparing adjacent words

### Intuition

For a list to be sorted, each adjacent pair must be in the correct order. Instead of sorting, we can directly verify that each word is lexicographically less than or equal to the next word according to the alien order. This avoids the overhead of sorting.

### Algorithm

1. Create a mapping from each character to its index position in the `order` string.
2. Iterate through adjacent pairs of words (`w1`, `w2`) in the array.
3. Compare characters at each position until a difference is found or one word ends.
4. If `w1` is longer than `w2` and all compared characters match, return `false` (prefix violation).
5. If characters differ, check that `w1`'s character has a smaller index than `w2`'s character in alien order. If not, return `false`.
6. If all adjacent pairs pass validation, return `true`.

::tabs-start

```python
class Solution:
    def isAlienSorted(self, words: List[str], order: str) -> bool:
        order_index = {c: i for i, c in enumerate(order)}

        for i in range(len(words) - 1):
            w1, w2 = words[i], words[i + 1]

            for j in range(len(w1)):
                if j == len(w2):
                    return False

                if w1[j] != w2[j]:
                    if order_index[w1[j]] > order_index[w2[j]]:
                        return False
                    break
        return True
```

```java
public class Solution {
    public boolean isAlienSorted(String[] words, String order) {
        int[] orderIndex = new int[26];
        for (int i = 0; i < order.length(); i++)
            orderIndex[order.charAt(i) - 'a'] = i;

        for (int i = 0; i < words.length - 1; i++) {
            String w1 = words[i], w2 = words[i + 1];
            int j = 0;

            for (; j < w1.length(); j++) {
                if (j == w2.length()) return false;
                if (w1.charAt(j) != w2.charAt(j)) {
                    if (orderIndex[w1.charAt(j) - 'a'] > orderIndex[w2.charAt(j) - 'a']) {
                        return false;
                    }
                    break;
                }
            }
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} words
   * @param {string} order
   * @return {boolean}
   */
  isAlienSorted(words: string[], order: string): boolean {
    let orderIndex: number[] = new Array(26).fill(0);
    for (let i = 0; i < order.length; i++) {
      orderIndex[order.charCodeAt(i) - 97] = i;
    }

    for (let i = 0; i < words.length - 1; i++) {
      let w1 = words[i],
        w2 = words[i + 1];

      for (let j = 0; j < w1.length; j++) {
        if (j === w2.length) return false;

        if (w1[j] !== w2[j]) {
          if (orderIndex[w1.charCodeAt(j) - 97] > orderIndex[w2.charCodeAt(j) - 97]) return false;
          break;
        }
      }
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m)$
- Space complexity: $O(1)$ since we have $26$ different characters.

> Where $n$ is the number of words and $m$ is the average length of a word.

## Common Pitfalls

### Ignoring the Prefix Case

When comparing two words where one is a prefix of the other (e.g., "apple" and "app"), the shorter word must come first. If the longer word appears before its prefix in the list, the order is invalid. Many solutions forget to check this case and only compare differing characters.

### Breaking Too Early or Too Late in Character Comparison

When comparing adjacent words character by character, you must break out of the loop as soon as you find the first differing character. Continuing to compare after finding a difference can lead to incorrect conclusions, as only the first difference determines the relative order of two words.
