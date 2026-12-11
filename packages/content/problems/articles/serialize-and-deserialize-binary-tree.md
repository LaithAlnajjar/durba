## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Trees** - Understanding tree node structure with left and right children
- **Tree Traversal (DFS)** - Preorder traversal visits root, then left subtree, then right subtree
- **Tree Traversal (BFS)** - Level-order traversal processes nodes level by level using a queue
- **Recursion** - Building and reconstructing trees requires recursive thinking
- **String Manipulation** - Encoding tree structure into strings and parsing them back

## 1. Depth First Search

### Intuition

We want to turn a tree into a string (serialize) and then rebuild the same tree from that string (deserialize).
We use **preorder DFS (root → left → right)** because it naturally records a node before its children.

- When a node exists → record its value.
- When a child is missing → record `"N"` so we know where `null` pointers are.

Example:
`1,2,N,N,3,N,N` uniquely represents a tree.

During **deserialization**, we read the list in order:

- `"N"` → return `None`
- Otherwise → create node, then build left, then right.

This works because preorder always visits nodes in the exact structure order.

### Algorithm

#### **Serialize**

1. Use `dfs` preorder.
2. If node is `null` → append `"N"`.
3. Else append node value.
4. Recursively process left child, then right child.
5. Join list with commas → return string.

#### **Deserialize**

1. Split string into list `vals`.
2. Use an index to process values in order.
3. If current value is `"N"` → return `None`.
4. Otherwise create a node.
5. Recursively build left subtree.
6. Recursively build right subtree.
7. Return the root.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Codec:

    # Encodes a tree to a single string.
    def serialize(self, root: Optional[TreeNode]) -> str:
        res = []

        def dfs(node):
            if not node:
                res.append("N")
                return
            res.append(str(node.val))
            dfs(node.left)
            dfs(node.right)

        dfs(root)
        return ",".join(res)

    # Decodes your encoded data to tree.
    def deserialize(self, data: str) -> Optional[TreeNode]:
        vals = data.split(",")
        self.i = 0

        def dfs():
            if vals[self.i] == "N":
                self.i += 1
                return None
            node = TreeNode(int(vals[self.i]))
            self.i += 1
            node.left = dfs()
            node.right = dfs()
            return node

        return dfs()
```

```java
/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode() {}
 *     TreeNode(int val) { this.val = val; }
 *     TreeNode(int val, TreeNode left, TreeNode right) {
 *         this.val = val;
 *         this.left = left;
 *         this.right = right;
 *     }
 * }
 */

public class Codec {

    // Encodes a tree to a single string.
    public String serialize(TreeNode root) {
        List<String> res = new ArrayList<>();
        dfsSerialize(root, res);
        return String.join(",", res);
    }

    private void dfsSerialize(TreeNode node, List<String> res) {
        if (node == null) {
            res.add("N");
            return;
        }
        res.add(String.valueOf(node.val));
        dfsSerialize(node.left, res);
        dfsSerialize(node.right, res);
    }

    // Decodes your encoded data to tree.
    public TreeNode deserialize(String data) {
        String[] vals = data.split(",");
        int[] i = {0};
        return dfsDeserialize(vals, i);
    }

    private TreeNode dfsDeserialize(String[] vals, int[] i) {
        if (vals[i[0]].equals("N")) {
            i[0]++;
            return null;
        }
        TreeNode node = new TreeNode(Integer.parseInt(vals[i[0]]));
        i[0]++;
        node.left = dfsDeserialize(vals, i);
        node.right = dfsDeserialize(vals, i);
        return node;
    }
}
```

```typescript
class Codec {
  /**
   * Encodes a tree to a single string.
   *
   * @param {TreeNode} root
   * @return {string}
   */
  serialize(root: TreeNode | null): string {
    const res: string[] = [];
    this.dfsSerialize(root, res);
    return res.join(',');
  }

  dfsSerialize(node: TreeNode | null, res: string[]): void {
    if (node === null) {
      res.push('N');
      return;
    }
    res.push(node.val.toString());
    this.dfsSerialize(node.left, res);
    this.dfsSerialize(node.right, res);
  }

  /**
   * Decodes your encoded data to tree.
   *
   * @param {string} data
   * @return {TreeNode}
   */
  deserialize(data: string): TreeNode | null {
    const vals = data.split(',');
    const i = { val: 0 };
    return this.dfsDeserialize(vals, i);
  }

  dfsDeserialize(vals: string[], i: { val: number }): TreeNode | null {
    if (vals[i.val] === 'N') {
      i.val++;
      return null;
    }
    const node = new TreeNode(parseInt(vals[i.val]));
    i.val++;
    node.left = this.dfsDeserialize(vals, i);
    node.right = this.dfsDeserialize(vals, i);
    return node;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Breadth First Search

### Intuition

Instead of using DFS, we treat the tree like a queue (level order traversal).
BFS visits nodes level by level, so we simply record values in that order:

- If a node exists → record its value and push its children (even if they are `None`).
- If a node is missing → record `"N"` to mark empty spots.

This ensures the structure is preserved, because BFS processes nodes exactly how they appear in the tree layout.

During **deserialization**, we again use BFS:

- The first value is the root.
- Then for each node in the queue, assign its left and right children from the next values in the list.

This keeps the tree reconstruction aligned with the serialized order.

### Algorithm

#### **Serialize**

1. If root is `None` → return `"N"`.
2. Initialize a queue with `root`.
3. While queue is not empty:
   - Pop a node.
   - If node exists → append its value, push left & right children.
   - If node is missing → append `"N"`.
4. Join the list with commas and return.

#### **Deserialize**

1. Split string into list `vals`.
2. If first value is `"N"` → return `None`.
3. Create root from first value and push it into a queue.
4. Use an `index` to read the next values:
   - For each node popped from queue:
     - If `vals[index]` is not `"N"` → create left child & push.
     - Move `index`.
     - Repeat for right child.
5. Return the root of the rebuilt tree.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Codec:

    # Encodes a tree to a single string.
    def serialize(self, root: Optional[TreeNode]) -> str:
        if not root:
            return "N"
        res = []
        queue = deque([root])
        while queue:
            node = queue.popleft()
            if not node:
                res.append("N")
            else:
                res.append(str(node.val))
                queue.append(node.left)
                queue.append(node.right)
        return ",".join(res)

    # Decodes your encoded data to tree.
    def deserialize(self, data: str) -> Optional[TreeNode]:
        vals = data.split(",")
        if vals[0] == "N":
            return None
        root = TreeNode(int(vals[0]))
        queue = deque([root])
        index = 1
        while queue:
            node = queue.popleft()
            if vals[index] != "N":
                node.left = TreeNode(int(vals[index]))
                queue.append(node.left)
            index += 1
            if vals[index] != "N":
                node.right = TreeNode(int(vals[index]))
                queue.append(node.right)
            index += 1
        return root
```

```java
/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode() {}
 *     TreeNode(int val) { this.val = val; }
 *     TreeNode(int val, TreeNode left, TreeNode right) {
 *         this.val = val;
 *         this.left = left;
 *         this.right = right;
 *     }
 * }
 */

public class Codec {

    // Encodes a tree to a single string.
    public String serialize(TreeNode root) {
        if (root == null) return "N";
        StringBuilder res = new StringBuilder();
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);

        while (!queue.isEmpty()) {
            TreeNode node = queue.poll();
            if (node == null) {
                res.append("N,");
            } else {
                res.append(node.val).append(",");
                queue.add(node.left);
                queue.add(node.right);
            }
        }
        return res.toString();
    }

    // Decodes your encoded data to tree.
    public TreeNode deserialize(String data) {
        String[] vals = data.split(",");
        if (vals[0].equals("N")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(vals[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        int index = 1;

        while (!queue.isEmpty()) {
            TreeNode node = queue.poll();
            if (!vals[index].equals("N")) {
                node.left = new TreeNode(Integer.parseInt(vals[index]));
                queue.add(node.left);
            }
            index++;
            if (!vals[index].equals("N")) {
                node.right = new TreeNode(Integer.parseInt(vals[index]));
                queue.add(node.right);
            }
            index++;
        }
        return root;
    }
}
```

```typescript
class Codec {
  /**
   * Encodes a tree to a single string.
   *
   * @param {TreeNode} root
   * @return {string}
   */
  serialize(root: TreeNode | null): string {
    if (!root) return 'N';
    const res: (number | string)[] = [];
    const queue = new Queue();
    queue.push(root);

    while (!queue.isEmpty()) {
      const node: TreeNode | null = queue.pop();
      if (!node) {
        res.push('N');
      } else {
        res.push(node.val);
        queue.push(node.left);
        queue.push(node.right);
      }
    }
    return res.join(',');
  }

  /**
   * Decodes your encoded data to tree.
   *
   * @param {string} data
   * @return {TreeNode}
   */
  deserialize(data: string): TreeNode | null {
    const vals = data.split(',');
    if (vals[0] === 'N') return null;
    const root = new TreeNode(parseInt(vals[0]));
    const queue = new Queue([root]);
    let index = 1;

    while (!queue.isEmpty()) {
      const node: TreeNode = queue.pop();
      if (vals[index] !== 'N') {
        node.left = new TreeNode(parseInt(vals[index]));
        queue.push(node.left);
      }
      index++;
      if (vals[index] !== 'N') {
        node.right = new TreeNode(parseInt(vals[index]));
        queue.push(node.right);
      }
      index++;
    }
    return root;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Forgetting to Handle Null Nodes

A common mistake is not encoding null children in the serialized string. Without explicit null markers (like `"N"`), the tree structure becomes ambiguous during deserialization. Two different trees could produce the same serialized string if nulls are omitted.

### Using a Global Index Without Proper State Management

When deserializing with DFS, using a simple integer variable as an index fails because the index must persist across recursive calls. In many languages, primitive integers are passed by value, so the incremented index is lost when returning from recursion. The solution is to use a mutable wrapper (like an array or object) to maintain the index state.

### Incorrect Order of Building Left and Right Subtrees

The deserialization must rebuild children in the exact same order they were serialized. If you serialize using preorder (root, left, right), you must deserialize in preorder too. Building the right subtree before the left will produce an incorrect tree structure.

### Not Handling Empty Trees

An empty tree (null root) is a valid input that requires special handling. Forgetting to check for this case in both serialization and deserialization leads to null pointer exceptions or incorrect output.

### Delimiter Conflicts with Node Values

Using a delimiter that could appear in node values causes parsing errors. For example, if nodes can have negative values and you use `-` as a delimiter, parsing becomes ambiguous. Using a character that cannot appear in integer values (like `,`) avoids this issue.
