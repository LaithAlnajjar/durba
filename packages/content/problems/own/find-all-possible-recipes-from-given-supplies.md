---
number: 2115
title: Find All Possible Recipes from Given Supplies
difficulty: Medium
pattern: Graphs
summary: 'Each recipe has a name and a list of ingredients. An ingredient can be another recipe. You have endless amounts of some supplies. Return every recipe you can make, in any order.'
example: { input: 'recipes = ["bread", "sandwich"], ingredients = [["yeast", "flour"], ["bread", "meat"]], supplies = ["yeast", "flour", "meat"]', output: '["bread", "sandwich"]' }
complexity: 'Aim for time proportional to the total number of ingredients and supplies.'
hints:
  - 'Once you have made bread, how is it different from flour?'
  - 'For each recipe, count the ingredients that are still missing.'
  - 'From each ingredient, you need to know quickly which recipes use it.'
---
## 1. Go Round Until Nothing Changes

### Intuition

Go through all the recipes. Whenever you have every ingredient, the dish is made, and from now on it counts as a supply. A new supply can make an earlier recipe possible, so go round again. Stop when a whole round gave nothing new.

It's simple and right. In the worst case, each round finds only one more dish.

### Algorithm

1. Put the supplies into a set.
2. Go through the recipes that aren't made yet. If all the ingredients are in the set, add the recipe to the set and to the answer.
3. Repeat until a round adds nothing.

::tabs-start

```python
class Solution:
    def findAllRecipes(self, recipes: List[str], ingredients: List[List[str]], supplies: List[str]) -> List[str]:
        have = set(supplies)
        made = []
        changed = True
        while changed:
            changed = False
            for recipe, needs in zip(recipes, ingredients):
                if recipe not in have and all(item in have for item in needs):
                    have.add(recipe)
                    made.append(recipe)
                    changed = True
        return made
```

```python check
s = Solution()
assert s.findAllRecipes(["sandwich", "bread"], [["bread", "meat"], ["yeast", "flour"]], ["yeast", "flour", "meat"]) == ["bread", "sandwich"]
assert s.findAllRecipes(["a", "b"], [["b"], ["a"]], ["c"]) == []
```

```typescript
function findAllRecipes(recipes: string[], ingredients: string[][], supplies: string[]): string[] {
    const have = new Set(supplies);
    const made: string[] = [];
    let changed = true;
    while (changed) {
        changed = false;
        recipes.forEach((recipe, i) => {
            if (have.has(recipe) || !ingredients[i].every((item) => have.has(item))) return;
            have.add(recipe);
            made.push(recipe);
            changed = true;
        });
    }
    return made;
}
```

```typescript check
assert.deepEqual(
    findAllRecipes(['sandwich', 'bread'], [['bread', 'meat'], ['yeast', 'flour']], ['yeast', 'flour', 'meat']),
    ['bread', 'sandwich'],
);
assert.deepEqual(findAllRecipes(['a', 'b'], [['b'], ['a']], ['c']), []);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \cdot t)$, with $n$ recipes and $t$ ingredients in all the lists together
- Space complexity: $O(n + s)$, with $s$ supplies

## 2. Topological Sort

### Intuition

Draw an arrow from each ingredient to the recipes that use it. A recipe waits for as many things as it has ingredients. Supplies wait for nothing.

That's Kahn's algorithm, with the supplies as the first things in the queue. Take something out, and every recipe that uses it misses one thing less. When nothing is missing, the dish is made, and it goes into the queue like any other ingredient.

Two recipes that need each other never get down to 0. You don't have to handle that case yourself.

### Algorithm

1. For each ingredient, list the recipes that use it. For each recipe, count its ingredients.
2. Put all the supplies into a queue.
3. Take an item out. Lower the count of each recipe that uses it.
4. If a count reaches 0, add that recipe to the answer and to the queue.

::tabs-start

```python
from collections import defaultdict, deque

class Solution:
    def findAllRecipes(self, recipes: List[str], ingredients: List[List[str]], supplies: List[str]) -> List[str]:
        used_in = defaultdict(list)
        missing = {}
        for recipe, needs in zip(recipes, ingredients):
            missing[recipe] = len(needs)
            for item in needs:
                used_in[item].append(recipe)

        made = []
        ready = deque(supplies)
        while ready:
            item = ready.popleft()
            for recipe in used_in[item]:
                missing[recipe] -= 1
                if missing[recipe] == 0:
                    made.append(recipe)
                    ready.append(recipe)
        return made
```

```python check
s = Solution()
assert s.findAllRecipes(["bread"], [["yeast", "flour"]], ["yeast", "flour", "corn"]) == ["bread"]
assert s.findAllRecipes(["burger", "sandwich", "bread"], [["sandwich", "meat", "bread"], ["bread", "meat"], ["yeast", "flour"]], ["yeast", "flour", "meat"]) == ["bread", "sandwich", "burger"]
assert s.findAllRecipes(["a", "b"], [["b"], ["a"]], ["c"]) == []
```

```typescript
function findAllRecipes(recipes: string[], ingredients: string[][], supplies: string[]): string[] {
    const usedIn = new Map<string, string[]>();
    const missing = new Map<string, number>();
    recipes.forEach((recipe, i) => {
        missing.set(recipe, ingredients[i].length);
        for (const item of ingredients[i]) {
            usedIn.set(item, [...(usedIn.get(item) ?? []), recipe]);
        }
    });

    const made: string[] = [];
    const ready = [...supplies];
    for (const item of ready) {
        for (const recipe of usedIn.get(item) ?? []) {
            const left = missing.get(recipe)! - 1;
            missing.set(recipe, left);
            if (left === 0) {
                made.push(recipe);
                ready.push(recipe);
            }
        }
    }
    return made;
}
```

```typescript check
assert.deepEqual(findAllRecipes(['bread'], [['yeast', 'flour']], ['yeast', 'flour', 'corn']), ['bread']);
assert.deepEqual(
    findAllRecipes(
        ['burger', 'sandwich', 'bread'],
        [['sandwich', 'meat', 'bread'], ['bread', 'meat'], ['yeast', 'flour']],
        ['yeast', 'flour', 'meat'],
    ),
    ['bread', 'sandwich', 'burger'],
);
assert.deepEqual(findAllRecipes(['a', 'b'], [['b'], ['a']], ['c']), []);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + t + s)$ for $n$ recipes, $t$ ingredients in all and $s$ supplies
- Space complexity: $O(n + t + s)$

## Common Pitfalls

### Only counting the recipes as nodes

If an ingredient is neither a supply nor a recipe, the dish can never be made. When you count **all** the ingredients, this works by itself: that one count never reaches 0.

### Recursion without a loop check

You can also ask for each recipe "can I make this?" and go down into its ingredients. Then two recipes that need each other send you round for ever. You'd need the three states from cycle detection.
