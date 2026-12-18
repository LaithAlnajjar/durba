import type { Algorithm } from '../define';
import { aStar } from './a-star';
import { addWithCarry } from './add-with-carry';
import { bestStretch } from './best-stretch';
import { bestTrade } from './best-trade';
import { bestWindowSum } from './best-window-sum';
import { binarySearch } from './binary-search';
import { binaryTrieXor } from './binary-trie-xor';
import { blockSum } from './block-sum';
import { bstSearch } from './bst-search';
import { buildTree } from './build-tree';
import { cheapestClimb } from './cheapest-climb';
import { cheapestCuts } from './cheapest-cuts';
import { cheapestPath } from './cheapest-path';
import { combinationSum } from './combination-sum';
import { commonDivisor } from './common-divisor';
import { commonLetters } from './common-letters';
import { countAtMost } from './count-at-most';
import { countComponents } from './count-components';
import { countIslands } from './count-islands';
import { cutIntoPieces } from './cut-into-pieces';
import { cutIntoWords } from './cut-into-words';
import { cycleStart } from './cycle-start';
import { dailyTemperatures } from './daily-temperatures';
import { deleteFromSearchTree } from './delete-from-search-tree';
import { digitDp } from './digit-dp';
import { dijkstra } from './dijkstra';
import { directedCycle } from './directed-cycle';
import { edgesToLists } from './edges-to-lists';
import { editDistance } from './edit-distance';
import { everyEdgeOnce } from './every-edge-once';
import { extraEdge } from './extra-edge';
import { fastPower } from './fast-power';
import { fewestCoins } from './fewest-coins';
import { fewestJumps } from './fewest-jumps';
import { fewestRemovals } from './fewest-removals';
import { fewestWalls } from './fewest-walls';
import { fibonacciCalls } from './fibonacci-calls';
import { findPattern } from './find-pattern';
import { finishOrder } from './finish-order';
import { finishTimes } from './finish-times';
import { firstAtLeast } from './first-at-least';
import { graphDistances } from './graph-distances';
import { groupAnagrams } from './group-anagrams';
import { growFromCentre } from './grow-from-centre';
import { growingArray } from './growing-array';
import { hasDuplicate } from './has-duplicate';
import { heapPop } from './heap-pop';
import { heapPush } from './heap-push';
import { insertAndShift } from './insert-and-shift';
import { insertionSort } from './insertion-sort';
import { joinGroups } from './join-groups';
import { kLargest } from './k-largest';
import { kahn } from './kahn';
import { kruskal } from './kruskal';
import { kthSmallest } from './kth-smallest';
import { largestRectangle } from './largest-rectangle';
import { levelOrder } from './level-order';
import { limitedFlights } from './limited-flights';
import { longestConsecutive } from './longest-consecutive';
import { longestRising } from './longest-rising';
import { longestUnique } from './longest-unique';
import { lowestCommonAncestor } from './lowest-common-ancestor';
import { lowestOne } from './lowest-one';
import { lruCache } from './lru-cache';
import { manacher } from './manacher';
import { matchingBrackets } from './matching-brackets';
import { mergeIntervals } from './merge-intervals';
import { mergeKLists } from './merge-k-lists';
import { mergeLists } from './merge-lists';
import { mergeSort } from './merge-sort';
import { mergeSorted } from './merge-sorted';
import { minimumWindow } from './minimum-window';
import { mostWater } from './most-water';
import { multiplyDigits } from './multiply-digits';
import { nQueens } from './n-queens';
import { packTheBag } from './pack-the-bag';
import { pairInSorted } from './pair-in-sorted';
import { pairsCancel } from './pairs-cancel';
import { pascalNcr } from './pascal-ncr';
import { pathsWithSum } from './paths-with-sum';
import { permutations } from './permutations';
import { prefixLengths } from './prefix-lengths';
import { prim } from './prim';
import { productExceptSelf } from './product-except-self';
import { queueFromStacks } from './queue-from-stacks';
import { rangeSum } from './range-sum';
import { rangeUpdates } from './range-updates';
import { removeFromEnd } from './remove-from-end';
import { reverseBits } from './reverse-bits';
import { reverseList } from './reverse-list';
import { robHouses } from './rob-houses';
import { robTree } from './rob-tree';
import { rollingHash } from './rolling-hash';
import { roomsNeeded } from './rooms-needed';
import { rotateImage } from './rotate-image';
import { roundTrip } from './round-trip';
import { roundTripGroups } from './round-trip-groups';
import { runTasks } from './run-tasks';
import { runningMedian } from './running-median';
import { searchRotated } from './search-rotated';
import { shareOut } from './share-out';
import { shareTheJobs } from './share-the-jobs';
import { shortenTheWay } from './shorten-the-way';
import { shortestWithSum } from './shortest-with-sum';
import { sieve } from './sieve';
import { slowestSpeed } from './slowest-speed';
import { smallestEnds } from './smallest-ends';
import { smallestInRange } from './smallest-in-range';
import { sortColors } from './sort-colors';
import { spiralOrder } from './spiral-order';
import { spreadFromMany } from './spread-from-many';
import { stairsWithMemo } from './stairs-with-memo';
import { subsets } from './subsets';
import { subsetsWithRepeats } from './subsets-with-repeats';
import { sumBlocks } from './sum-blocks';
import { sumEqualsK } from './sum-equals-k';
import { threeSum } from './three-sum';
import { toBinary } from './to-binary';
import { topKFrequent } from './top-k-frequent';
import { tradeWithRest } from './trade-with-rest';
import { trapRain } from './trap-rain';
import { treeBalanced } from './tree-balanced';
import { treeDiameter } from './tree-diameter';
import { treeOrders } from './tree-orders';
import { trieInsert } from './trie-insert';
import { trieWildcard } from './trie-wildcard';
import { twoColouring } from './two-colouring';
import { twoSum } from './two-sum';
import { uniqueSorted } from './unique-sorted';
import { validateSearchTree } from './validate-search-tree';
import { waterJugs } from './water-jugs';
import { weakLinks } from './weak-links';
import { weightedPick } from './weighted-pick';
import { windowMaximum } from './window-maximum';
import { wordSearch } from './word-search';
import { wordsOnGrid } from './words-on-grid';
import { zValues } from './z-values';

/** Every walkthrough, by the id used in `<Visualizer algo="..." />`. */
export const algorithms: Record<string, Algorithm> = {
  'a-star': aStar,
  'add-with-carry': addWithCarry,
  'best-stretch': bestStretch,
  'best-trade': bestTrade,
  'best-window-sum': bestWindowSum,
  'binary-search': binarySearch,
  'binary-trie-xor': binaryTrieXor,
  'block-sum': blockSum,
  'bst-search': bstSearch,
  'build-tree': buildTree,
  'cheapest-climb': cheapestClimb,
  'cheapest-cuts': cheapestCuts,
  'cheapest-path': cheapestPath,
  'combination-sum': combinationSum,
  'common-divisor': commonDivisor,
  'common-letters': commonLetters,
  'count-at-most': countAtMost,
  'count-components': countComponents,
  'count-islands': countIslands,
  'cut-into-pieces': cutIntoPieces,
  'cut-into-words': cutIntoWords,
  'cycle-start': cycleStart,
  'daily-temperatures': dailyTemperatures,
  'delete-from-search-tree': deleteFromSearchTree,
  'digit-dp': digitDp,
  dijkstra: dijkstra,
  'directed-cycle': directedCycle,
  'edges-to-lists': edgesToLists,
  'edit-distance': editDistance,
  'every-edge-once': everyEdgeOnce,
  'extra-edge': extraEdge,
  'fast-power': fastPower,
  'fewest-coins': fewestCoins,
  'fewest-jumps': fewestJumps,
  'fewest-removals': fewestRemovals,
  'fewest-walls': fewestWalls,
  'fibonacci-calls': fibonacciCalls,
  'find-pattern': findPattern,
  'finish-order': finishOrder,
  'finish-times': finishTimes,
  'first-at-least': firstAtLeast,
  'graph-distances': graphDistances,
  'group-anagrams': groupAnagrams,
  'grow-from-centre': growFromCentre,
  'growing-array': growingArray,
  'has-duplicate': hasDuplicate,
  'heap-pop': heapPop,
  'heap-push': heapPush,
  'insert-and-shift': insertAndShift,
  'insertion-sort': insertionSort,
  'join-groups': joinGroups,
  'k-largest': kLargest,
  kahn: kahn,
  kruskal: kruskal,
  'kth-smallest': kthSmallest,
  'largest-rectangle': largestRectangle,
  'level-order': levelOrder,
  'limited-flights': limitedFlights,
  'longest-consecutive': longestConsecutive,
  'longest-rising': longestRising,
  'longest-unique': longestUnique,
  'lowest-common-ancestor': lowestCommonAncestor,
  'lowest-one': lowestOne,
  'lru-cache': lruCache,
  manacher: manacher,
  'matching-brackets': matchingBrackets,
  'merge-intervals': mergeIntervals,
  'merge-k-lists': mergeKLists,
  'merge-lists': mergeLists,
  'merge-sort': mergeSort,
  'merge-sorted': mergeSorted,
  'minimum-window': minimumWindow,
  'most-water': mostWater,
  'multiply-digits': multiplyDigits,
  'n-queens': nQueens,
  'pack-the-bag': packTheBag,
  'pair-in-sorted': pairInSorted,
  'pairs-cancel': pairsCancel,
  'pascal-ncr': pascalNcr,
  'paths-with-sum': pathsWithSum,
  permutations: permutations,
  'prefix-lengths': prefixLengths,
  prim: prim,
  'product-except-self': productExceptSelf,
  'queue-from-stacks': queueFromStacks,
  'range-sum': rangeSum,
  'range-updates': rangeUpdates,
  'remove-from-end': removeFromEnd,
  'reverse-bits': reverseBits,
  'reverse-list': reverseList,
  'rob-houses': robHouses,
  'rob-tree': robTree,
  'rolling-hash': rollingHash,
  'rooms-needed': roomsNeeded,
  'rotate-image': rotateImage,
  'round-trip': roundTrip,
  'round-trip-groups': roundTripGroups,
  'run-tasks': runTasks,
  'running-median': runningMedian,
  'search-rotated': searchRotated,
  'share-out': shareOut,
  'share-the-jobs': shareTheJobs,
  'shorten-the-way': shortenTheWay,
  'shortest-with-sum': shortestWithSum,
  sieve: sieve,
  'slowest-speed': slowestSpeed,
  'smallest-ends': smallestEnds,
  'smallest-in-range': smallestInRange,
  'sort-colors': sortColors,
  'spiral-order': spiralOrder,
  'spread-from-many': spreadFromMany,
  'stairs-with-memo': stairsWithMemo,
  subsets: subsets,
  'subsets-with-repeats': subsetsWithRepeats,
  'sum-blocks': sumBlocks,
  'sum-equals-k': sumEqualsK,
  'three-sum': threeSum,
  'to-binary': toBinary,
  'top-k-frequent': topKFrequent,
  'trade-with-rest': tradeWithRest,
  'trap-rain': trapRain,
  'tree-balanced': treeBalanced,
  'tree-diameter': treeDiameter,
  'tree-orders': treeOrders,
  'trie-insert': trieInsert,
  'trie-wildcard': trieWildcard,
  'two-colouring': twoColouring,
  'two-sum': twoSum,
  'unique-sorted': uniqueSorted,
  'validate-search-tree': validateSearchTree,
  'water-jugs': waterJugs,
  'weak-links': weakLinks,
  'weighted-pick': weightedPick,
  'window-maximum': windowMaximum,
  'word-search': wordSearch,
  'words-on-grid': wordsOnGrid,
  'z-values': zValues,
};
