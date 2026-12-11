## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - Storing and looking up key-value pairs in O(1) time
- **String Iteration** - Traversing characters in a string by index
- **Bijective Mapping** - Understanding one-to-one correspondence between two sets

## 1. Hash Map (Two Pass)

### Intuition

Two strings are isomorphic if there's a one-to-one mapping between their characters. We need to ensure that each character in `s` maps to exactly one character in `t`, and vice versa. A single pass checking only `s -> t` mapping isn't enough because two different characters in `s` could map to the same character in `t`. By running the check twice (once for `(s, t)` and once for `(t, s)`), we guarantee the mapping is bijective.

### Algorithm

1. Create a helper function that checks if characters from one string map consistently to another:
   - Use a hash map to store the character mappings.
   - For each character, check if an existing mapping conflicts with the current pair.
2. Call the helper twice: once with `(s, t)` and once with `(t, s)`.
3. Return `true` only if both checks pass.

::tabs-start

```python
class Solution:
    def helper(self, s: str, t: str) -> bool:
        mp = {}
        for i in range(len(s)):
            if (s[i] in mp) and (mp[s[i]] != t[i]):
                return False
            mp[s[i]] = t[i]
        return True

    def isIsomorphic(self, s: str, t: str) -> bool:
        return self.helper(s, t) and self.helper(t, s)
```

```java
public class Solution {
    private boolean helper(String s, String t) {
        HashMap<Character, Character> map = new HashMap<>();
        for (int i = 0; i < s.length(); i++) {
            char sc = s.charAt(i);
            char tc = t.charAt(i);
            if (map.containsKey(sc) && map.get(sc) != tc) {
                return false;
            }
            map.put(sc, tc);
        }
        return true;
    }

    public boolean isIsomorphic(String s, String t) {
        return helper(s, t) && helper(t, s);
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} t
   * @return {boolean}
   */
  helper(s: string, t: string): boolean {
    const map = new Map<string, string>();
    for (let i = 0; i < s.length; i++) {
      if (map.has(s[i]) && map.get(s[i]) !== t[i]) {
        return false;
      }
      map.set(s[i], t[i]);
    }
    return true;
  }

  /**
   * @param {string} s
   * @param {string} t
   * @return {boolean}
   */
  isIsomorphic(s: string, t: string): boolean {
    return this.helper(s, t) && this.helper(t, s);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(m)$

> Where $n$ is the length of the input string and $m$ is the number of unique characters in the strings.

## 2. Hash Map (One Pass)

### Intuition

We can verify both mapping directions simultaneously in a single pass. By maintaining two hash maps, one for `s -> t` and one for `t -> s`, we check at each position that neither mapping is violated. If a character in `s` was previously mapped to a different character in `t`, or if a character in `t` was previously mapped to a different character in `s`, the strings aren't isomorphic.

### Algorithm

1. Create two hash maps: `mapST` for `s -> t` and `mapTS` for `t -> s`.
2. Iterate through both strings simultaneously:
   - If `s[i]` already maps to something other than `t[i]`, return `false`.
   - If `t[i]` already maps to something other than `s[i]`, return `false`.
   - Otherwise, record both mappings.
3. If the loop completes without conflicts, return `true`.

::tabs-start

```python
class Solution:
    def isIsomorphic(self, s: str, t: str) -> bool:
        mapST, mapTS = {}, {}

        for i in range(len(s)):
            c1, c2 = s[i], t[i]
            if ((c1 in mapST and mapST[c1] != c2) or
                (c2 in mapTS and mapTS[c2] != c1)):
                return False
            mapST[c1] = c2
            mapTS[c2] = c1

        return True
```

```java
public class Solution {
    public boolean isIsomorphic(String s, String t) {
        HashMap<Character, Character> mapST = new HashMap<>();
        HashMap<Character, Character> mapTS = new HashMap<>();

        for (int i = 0; i < s.length(); i++) {
            char c1 = s.charAt(i), c2 = t.charAt(i);

            if ((mapST.containsKey(c1) && mapST.get(c1) != c2) ||
                (mapTS.containsKey(c2) && mapTS.get(c2) != c1)) {
                return false;
            }

            mapST.put(c1, c2);
            mapTS.put(c2, c1);
        }

        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} t
   * @return {boolean}
   */
  isIsomorphic(s: string, t: string): boolean {
    const mapTS = new Map<string, string>();
    const mapST = new Map<string, string>();

    for (let i = 0; i < s.length; i++) {
      const c1 = s[i],
        c2 = t[i];

      if ((mapST.has(c1) && mapST.get(c1) !== c2) || (mapTS.has(c2) && mapTS.get(c2) !== c1)) {
        return false;
      }

      mapST.set(c1, c2);
      mapTS.set(c2, c1);
    }

    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(m)$

> Where $n$ is the length of the input string and $m$ is the number of unique characters in the strings.

## Common Pitfalls

### Only Checking One Direction of Mapping

Checking only that each character in `s` maps to a unique character in `t` is insufficient. You must also verify the reverse: that each character in `t` maps to a unique character in `s`. For example, `s = "ab"` and `t = "aa"` would pass a one-way check but fails the bidirectional requirement since both `'a'` and `'b'` map to `'a'`.

### Assuming Same Character Sets

The two strings may contain completely different character sets. Do not assume that a character appearing in `s` must also appear in `t`, or vice versa. The mapping must be established dynamically as you iterate through both strings.
