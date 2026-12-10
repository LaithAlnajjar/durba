## Prerequisites

Before attempting this problem, you should be comfortable with:

- **String Manipulation** - Building encoded strings and extracting substrings based on indices
- **Delimiter Design** - Understanding how to choose separators that won't conflict with input content
- **Length-Prefix Encoding** - Using string lengths to unambiguously mark boundaries between encoded segments

## 1. Encoding & Decoding

### Intuition

To encode a list of strings into a single string, we need a way to store each string so that we can later separate them correctly during decoding.
A simple and reliable strategy is to record the **length of each string** first, followed by a special separator, and then append all the strings together.
During decoding, we can read the recorded lengths to know exactly how many characters to extract for each original string.
This avoids any issues with special characters, commas, or symbols inside the strings because the lengths tell us precisely where each string starts and ends.

### Algorithm

#### Encoding

1. If the input list is empty, return an empty string.
2. Create an empty list to store the sizes of each string.
3. For each string, append its length to the sizes list.
4. Build a single string by:
   - Writing all sizes separated by commas.
   - Adding a `'#'` to mark the end of the size section.
   - Appending all the actual strings in order.
5. Return the final encoded string.

#### Decoding

1. If the encoded string is empty, return an empty list.
2. Read characters from the start until reaching `'#'` to extract all recorded sizes:
   - Parse each size by reading until a comma.
3. After the `'#'`, extract substrings according to the sizes list:
   - For each size, read that many characters and append the substring to the result.
4. Return the list of decoded strings.

::tabs-start

```python
class Solution:
    def encode(self, strs: List[str]) -> str:
        if not strs:
            return ""
        sizes, res = [], []
        for s in strs:
            sizes.append(len(s))
        for sz in sizes:
            res.append(str(sz))
            res.append(',')
        res.append('#')
        res.extend(strs)
        return ''.join(res)

    def decode(self, s: str) -> List[str]:
        if not s:
            return []
        sizes, res, i = [], [], 0
        while s[i] != '#':
            j = i
            while s[j] != ',':
                j += 1
            sizes.append(int(s[i:j]))
            i = j + 1
        i += 1
        for sz in sizes:
            res.append(s[i:i + sz])
            i += sz
        return res
```

```java
public class Solution {

    public String encode(List<String> strs) {
        if (strs.isEmpty()) return "";
        StringBuilder res = new StringBuilder();
        List<Integer> sizes = new ArrayList<>();
        for (String str : strs) {
            sizes.add(str.length());
        }
        for (int size : sizes) {
            res.append(size).append(',');
        }
        res.append('#');
        for (String str : strs) {
            res.append(str);
        }
        return res.toString();
    }

    public List<String> decode(String str) {
        if (str.length() == 0) {
            return new ArrayList<>();
        }
        List<String> res = new ArrayList<>();
        List<Integer> sizes = new ArrayList<>();
        int i = 0;
        while (str.charAt(i) != '#') {
            StringBuilder cur = new StringBuilder();
            while (str.charAt(i) != ',') {
                cur.append(str.charAt(i));
                i++;
            }
            sizes.add(Integer.parseInt(cur.toString()));
            i++;
        }
        i++;
        for (int sz : sizes) {
            res.add(str.substring(i, i + sz));
            i += sz;
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} strs
   * @returns {string}
   */
  encode(strs: string[]): string {
    if (strs.length === 0) return '';
    let sizes: number[] = [],
      parts: string[] = [];
    for (let s of strs) {
      sizes.push(s.length);
    }
    for (let sz of sizes) {
      parts.push(String(sz), ',');
    }
    parts.push('#', ...strs);
    return parts.join('');
  }

  /**
   * @param {string} str
   * @returns {string[]}
   */
  decode(str: string): string[] {
    if (str.length === 0) return [];
    let sizes: number[] = [],
      res: string[] = [],
      i = 0;
    while (str[i] !== '#') {
      let j = i;
      while (str[j] !== ',') {
        j++;
      }
      sizes.push(parseInt(str.substring(i, j), 10));
      i = j + 1;
    }
    i++;
    for (let sz of sizes) {
      res.push(str.substr(i, sz));
      i += sz;
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n)$ for each $encode()$ and $decode()$ function calls.
- Space complexity: $O(m + n)$ for each $encode()$ and $decode()$ function calls.

> Where $m$ is the sum of lengths of all the strings and $n$ is the number of strings.

## 2. Encoding & Decoding (Optimal)

### Intuition

Instead of storing all string lengths first and then appending the strings, we can directly attach each string to its length.  
For every string, we write **`length#string`**.  
The `#` character acts as a clear boundary between the length and the actual content, and using the length ensures we know exactly how many characters to read—no matter what characters appear in the string itself.  
During decoding, we simply read characters until we reach `#` to find the length, then extract exactly that many characters as the string.  
This approach is both simpler and more efficient because it avoids building separate sections for lengths and content.

### Algorithm

#### Encoding

1. Initialize an empty result builder (or list of string parts).
2. For each string in the list:
   - Compute its length.
   - Append `"length#string"` to the builder.
3. Return the final encoded string.

#### Decoding

1. Initialize an empty list for the decoded strings and a pointer `i = 0`.
2. While `i` is within the bounds of the encoded string:
   - Move a pointer `j` forward until it finds `'#'` — this segment represents the length.
   - Convert the substring `s[i:j]` into an integer `length`.
   - Move `i` to the character right after `'#'`.
   - Extract the next `length` characters — this is the original string.
   - Append the extracted string to the result list.
   - Move `i` forward by `length` to continue decoding the next segment.
3. Return the list of decoded strings.

::tabs-start

```python
class Solution:

    def encode(self, strs: List[str]) -> str:
        res = []
        for s in strs:
            res.append(str(len(s)))
            res.append("#")
            res.append(s)
        return "".join(res)

    def decode(self, s: str) -> List[str]:
        res = []
        i = 0

        while i < len(s):
            j = i
            while s[j] != '#':
                j += 1
            length = int(s[i:j])
            i = j + 1
            j = i + length
            res.append(s[i:j])
            i = j

        return res
```

```java
public class Solution {

    public String encode(List<String> strs) {
        StringBuilder res = new StringBuilder();
        for (String s : strs) {
            res.append(s.length()).append('#').append(s);
        }
        return res.toString();
    }

    public List<String> decode(String str) {
        List<String> res = new ArrayList<>();
        int i = 0;
        while (i < str.length()) {
            int j = i;
            while (str.charAt(j) != '#') {
                j++;
            }
            int length = Integer.parseInt(str.substring(i, j));
            i = j + 1;
            j = i + length;
            res.add(str.substring(i, j));
            i = j;
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} strs
   * @returns {string}
   */
  encode(strs: string[]): string {
    const res: string[] = [];
    for (let s of strs) {
      res.push(String(s.length), '#', s);
    }
    return res.join('');
  }

  /**
   * @param {string} str
   * @returns {string[]}
   */
  decode(str: string): string[] {
    let res: string[] = [];
    let i = 0;
    while (i < str.length) {
      let j = i;
      while (str[j] !== '#') {
        j++;
      }
      let length = parseInt(str.substring(i, j));
      i = j + 1;
      j = i + length;
      res.push(str.substring(i, j));
      i = j;
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n)$ for each $encode()$ and $decode()$ function calls.
- Space complexity: $O(m + n)$ for each $encode()$ and $decode()$ function calls.

> Where $m$ is the sum of lengths of all the strings and $n$ is the number of strings.

## Common Pitfalls

### Using a Delimiter That Can Appear in the Strings

Choosing a simple delimiter like a comma or space will break decoding if that character appears inside the original strings. The length-prefixing approach avoids this by using the length to know exactly how many characters to read, making the content irrelevant.

### Not Handling Empty Strings or Empty Lists

Edge cases like an empty input list or strings that are themselves empty ("") require careful handling. Ensure your encoding distinguishes between an empty list and a list containing one empty string, and that decoding correctly reconstructs zero-length strings.

### Parsing Length Incorrectly for Multi-Digit Numbers

When the length of a string is 10 or more, the length prefix becomes multi-digit. Ensure you read all digits before the `#` separator rather than just assuming a single digit. Using a loop to collect characters until reaching `#` handles this correctly.
