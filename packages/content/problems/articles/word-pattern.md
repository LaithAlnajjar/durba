## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - Using dictionaries for efficient key-value lookups and storing mappings
- **Bijection Concept** - Understanding one-to-one correspondence where each key maps to exactly one value and vice versa
- **String Manipulation** - Splitting strings by delimiters and iterating through characters

## 1. Two Hash Maps

### Intuition

A valid pattern match requires a bijection (one-to-one correspondence) between pattern characters and words. Each character must map to exactly one word, and each word must map to exactly one character. Using two hash maps allows us to verify both directions of this mapping simultaneously as we iterate through the `pattern` and `words`.

### Algorithm

1. Split the string s into an array of words.
2. If the pattern length does not equal the number of words, return false.
3. Create two maps: one mapping characters to words, another mapping words to characters.
4. For each character-word pair, check if existing mappings are consistent with the current pair.
5. If a conflict is found in either direction, return false. Otherwise, update both mappings.
6. Return true if all pairs are processed without conflicts.

::tabs-start

```python
class Solution:
    def wordPattern(self, pattern: str, s: str) -> bool:
        words = s.split(" ")
        if len(pattern) != len(words):
            return False

        charToWord = {}
        wordToChar = {}

        for c, w in zip(pattern, words):
            if c in charToWord and charToWord[c] != w:
                return False
            if w in wordToChar and wordToChar[w] != c:
                return False
            charToWord[c] = w
            wordToChar[w] = c
        return True
```

```java
public class Solution {
    public boolean wordPattern(String pattern, String s) {
        String[] words = s.split(" ");
        if (pattern.length() != words.length) {
            return false;
        }

        Map<Character, String> charToWord = new HashMap<>();
        Map<String, Character> wordToChar = new HashMap<>();

        for (int i = 0; i < pattern.length(); i++) {
            char c = pattern.charAt(i);
            String w = words[i];

            if (charToWord.containsKey(c) && !charToWord.get(c).equals(w)) {
                return false;
            }
            if (wordToChar.containsKey(w) && wordToChar.get(w) != c) {
                return false;
            }

            charToWord.put(c, w);
            wordToChar.put(w, c);
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} pattern
   * @param {string} s
   * @return {boolean}
   */
  wordPattern(pattern: string, s: string): boolean {
    const words = s.split(' ');
    if (pattern.length !== words.length) {
      return false;
    }

    const charToWord = new Map<string, string>();
    const wordToChar = new Map<string, string>();

    for (let i = 0; i < pattern.length; i++) {
      const c = pattern[i];
      const w = words[i];

      if (charToWord.has(c) && charToWord.get(c) !== w) {
        return false;
      }
      if (wordToChar.has(w) && wordToChar.get(w) !== c) {
        return false;
      }

      charToWord.set(c, w);
      wordToChar.set(w, c);
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(m)$

> Where $n$ is the length of the string $pattern$ and $m$ is the length of the string $s$.

## 2. Two Hash Maps (Optimal)

### Intuition

Instead of storing the actual mapping, we store the index where each character or word was last seen. If a character and word form a valid pair, they should always have been last seen at the same index. This elegant approach uses the index as a signature that both the `character` and `word` must share to be valid mappings.

### Algorithm

1. Split the string into words and verify the lengths match.
2. Create two maps storing the last seen index for each character and each word.
3. For each position, check if the stored index for the current character equals the stored index for the current word.
4. If they differ, the mapping is invalid; return false.
5. Update both maps with the current index (using i+1 to distinguish from default 0).
6. Return true if all positions pass the check.

::tabs-start

```python
class Solution:
    def wordPattern(self, pattern: str, s: str) -> bool:
        charToWord = {}
        wordToChar = {}
        words = s.split()

        if len(pattern) != len(words):
            return False

        for i, (c, word) in enumerate(zip(pattern, words)):
            if charToWord.get(c, 0) != wordToChar.get(word, 0):
                return False
            charToWord[c] = i + 1
            wordToChar[word] = i + 1

        return True
```

```java
public class Solution {
    public boolean wordPattern(String pattern, String s) {
        Map<Character, Integer> charToWord = new HashMap<>();
        Map<String, Integer> wordToChar = new HashMap<>();
        String[] words = s.split(" ");

        if (words.length != pattern.length()) return false;

        for (int i = 0; i < pattern.length(); i++) {
            if (charToWord.containsKey(pattern.charAt(i)) &&
                !words[charToWord.get(pattern.charAt(i))].equals(words[i])) {
                return false;
            }

            if (wordToChar.containsKey(words[i]) &&
                pattern.charAt(wordToChar.get(words[i])) != pattern.charAt(i)) {
                return false;
            }

            charToWord.put(pattern.charAt(i), i);
            wordToChar.put(words[i], i);
        }

        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} pattern
   * @param {string} s
   * @return {boolean}
   */
  wordPattern(pattern: string, s: string): boolean {
    const charToWord = new Map<string, number>();
    const wordToChar = new Map<string, number>();
    const words = s.split(' ');

    if (pattern.length !== words.length) {
      return false;
    }

    for (let i = 0; i < words.length; i++) {
      const c = pattern[i];
      const word = words[i];

      if ((charToWord.get(c) || 0) !== (wordToChar.get(word) || 0)) {
        return false;
      }

      charToWord.set(c, i + 1);
      wordToChar.set(word, i + 1);
    }

    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(m)$

> Where $n$ is the length of the string $pattern$ and $m$ is the length of the string $s$.

## 3. Hash Set

### Intuition

We can use a hash map to track character to word mappings and a hash set to track which words have already been assigned to some character. When we encounter a new `character`, we check if its corresponding `word` is already used by another character. This ensures the bijection property using less memory than two full maps.

### Algorithm

1. Split the string and verify the pattern and word counts match.
2. Create a map for character to index and a set for used words.
3. For each character-word pair, if the character was seen before, verify it maps to the same word.
4. If the character is new, check if the word is already in the used set (which would indicate a duplicate mapping).
5. If the word is already used by another character, return false. Otherwise, add the mapping and mark the word as used.
6. Return true if all pairs pass validation.

::tabs-start

```python
class Solution:
    def wordPattern(self, pattern: str, s: str) -> bool:
        words = s.split()
        if len(pattern) != len(words):
            return False

        charToWord = {}
        store = set()

        for i, (c, w) in enumerate(zip(pattern, words)):
            if c in charToWord:
                if words[charToWord[c]] != w:
                    return False
            else:
                if w in store:
                    return False
                charToWord[c] = i
                store.add(w)

        return True
```

```java
public class Solution {
    public boolean wordPattern(String pattern, String s) {
        String[] words = s.split(" ");
        if (pattern.length() != words.length) return false;

        Map<Character, Integer> charToWord = new HashMap<>();
        Set<String> store = new HashSet<>();

        for (int i = 0; i < pattern.length(); i++) {
            char c = pattern.charAt(i);

            if (charToWord.containsKey(c)) {
                if (!words[charToWord.get(c)].equals(words[i])) {
                    return false;
                }
            } else {
                if (store.contains(words[i])) {
                    return false;
                }
                charToWord.put(c, i);
                store.add(words[i]);
            }
        }

        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} pattern
   * @param {string} s
   * @return {boolean}
   */
  wordPattern(pattern: string, s: string): boolean {
    const charToWord = new Map<string, number>();
    const wordToChar = new Map<string, number>();
    const words = s.split(' ');

    if (pattern.length !== words.length) {
      return false;
    }

    for (let i = 0; i < words.length; i++) {
      const c = pattern[i];
      const word = words[i];

      if ((charToWord.get(c) || 0) !== (wordToChar.get(word) || 0)) {
        return false;
      }

      charToWord.set(c, i + 1);
      wordToChar.set(word, i + 1);
    }

    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(m)$

> Where $n$ is the length of the string $pattern$ and $m$ is the length of the string $s$.

## 4. Single Hash Map

### Intuition

Using only one hash map from character to index, we can still verify the bijection by iterating through existing mappings when encountering a new character. Since there are at most 26 lowercase letters, this iteration is bounded by a constant. We check if any existing `character` already maps to the current `word`, ensuring no two characters share the same word.

### Algorithm

1. Split the string and check that pattern and word counts are equal.
2. Create a single map from characters to their first occurrence index.
3. For each character-word pair, if the character exists in the map, verify the stored index points to the same word.
4. If the character is new, iterate through all existing mappings to ensure no other character maps to this word.
5. If a conflict is found, return false. Otherwise, add the new mapping.
6. Return true after processing all pairs successfully.

::tabs-start

```python
class Solution:
    def wordPattern(self, pattern: str, s: str) -> bool:
        words = s.split()
        if len(pattern) != len(words):
            return False

        charToWord = {}

        for i, (c, w) in enumerate(zip(pattern, words)):
            if c in charToWord:
                if words[charToWord[c]] != w:
                    return False
            else:
                # iterates atmost 26 times (a - z)
                for k in charToWord:
                    if words[charToWord[k]] == w:
                        return False
                charToWord[c] = i

        return True
```

```java
public class Solution {
    public boolean wordPattern(String pattern, String s) {
        String[] words = s.split(" ");
        if (pattern.length() != words.length) {
            return false;
        }

        Map<Character, Integer> charToWord = new HashMap<>();
        for (int i = 0; i < pattern.length(); i++) {
            char c = pattern.charAt(i);
            String w = words[i];

            if (charToWord.containsKey(c)) {
                if (!words[charToWord.get(c)].equals(w)) {
                    return false;
                }
            } else {
                for (Map.Entry<Character, Integer> entry : charToWord.entrySet()) {
                    if (words[entry.getValue()].equals(w)) {
                        return false;
                    }
                }
                charToWord.put(c, i);
            }
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} pattern
   * @param {string} s
   * @return {boolean}
   */
  wordPattern(pattern: string, s: string): boolean {
    const words = s.split(' ');
    if (pattern.length !== words.length) {
      return false;
    }

    const charToWord = new Map<string, number>();
    for (let i = 0; i < pattern.length; i++) {
      const c = pattern[i];
      const w = words[i];

      if (charToWord.has(c)) {
        if (words[charToWord.get(c)!] !== w) {
          return false;
        }
      } else {
        for (const [key, index] of charToWord.entries()) {
          if (words[index] === w) {
            return false;
          }
        }
        charToWord.set(c, i);
      }
    }

    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(m)$

> Where $n$ is the length of the string $pattern$ and $m$ is the length of the string $s$.

## Common Pitfalls

### Only Checking One Direction of the Mapping

A common mistake is using only one hash map to check if each pattern character maps to the same word, but forgetting to verify the reverse. This fails cases like `pattern = "abba"` and `s = "dog dog dog dog"` where `a -> dog` and `b -> dog` would both be stored, incorrectly returning `true`.

```python
# Wrong: Only checks character -> word
if c in charToWord and charToWord[c] != w:
    return False
charToWord[c] = w  # Missing reverse check!
```

### Forgetting to Check Length Mismatch Early

Failing to compare the pattern length with the word count before iterating leads to index errors or incorrect results. For example, `pattern = "ab"` with `s = "dog"` has a mismatch that should immediately return `false`.

```python
words = s.split()
# Wrong: Missing this check before the loop
if len(pattern) != len(words):
    return False
```
