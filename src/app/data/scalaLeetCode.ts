export interface ScalaLeetCodeProblem {
  id: number;
  slug: string; // e.g. "1207-unique-number-of-occurrences"
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  leetcodeUrl: string;
  category: string;
  tags: string[];
  scalaConcepts: string[];
  summary: string;
  solutionCode: string;
  timeComplexity: string;
  spaceComplexity: string;
  githubIssueNumber?: number; // Optional dedicated GitHub Issue for community discussions
  explanation: {
    approach: string;
    keyPoints: string[];
    walkthrough: { step: string; codeSnippet?: string; details: string }[];
  };
}

export const SCALA_LEETCODE_PROBLEMS: ScalaLeetCodeProblem[] = [
  {
    id: 1207,
    slug: '1207-unique-number-of-occurrences',
    title: 'Unique Number of Occurrences',
    difficulty: 'Easy',
    leetcodeUrl: 'https://leetcode.com/problems/unique-number-of-occurrences/',
    category: 'Arrays & Hashing',
    tags: ['Array', 'Hash Table', 'Counting'],
    scalaConcepts: ['groupBy(identity)', 'values', 'map', 'distinct', 'Immutability'],
    summary: 'Given an array of integers arr, return true if the number of occurrences of each value in the array is unique, or false otherwise.',
    solutionCode: `object Solution {
    def uniqueOccurrences(arr: Array[Int]): Boolean = {
        val freq = arr.groupBy(identity).values.map(_.size).toList
        freq.size == freq.distinct.size
    }
}`,
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    githubIssueNumber: 1,
    explanation: {
      approach: 'Leverage functional transformations in Scala to count item frequencies without mutable state, then verify if frequency counts contain duplicates.',
      keyPoints: [
        'groupBy(identity) groups identical array elements into a Map[Int, Array[Int]] where the key is the integer and value is the grouped items.',
        'values.map(_.size) extracts the occurrence counts directly into an iterable of frequencies.',
        'distinct removes duplicate frequencies; comparing freq.size with freq.distinct.size provides an immediate boolean check.'
      ],
      walkthrough: [
        {
          step: 'Group elements by value',
          codeSnippet: 'arr.groupBy(identity)',
          details: 'For input arr = Array(1, 2, 2, 1, 1, 3), grouping with identity produces Map(1 -> Array(1, 1, 1), 2 -> Array(2, 2), 3 -> Array(3)).'
        },
        {
          step: 'Compute frequencies',
          codeSnippet: '.values.map(_.size).toList',
          details: 'Extracts the sizes of each grouped array: List(3, 2, 1).'
        },
        {
          step: 'Check uniqueness',
          codeSnippet: 'freq.size == freq.distinct.size',
          details: 'Compares total counts with deduplicated counts. If every count is distinct, sizes match and return true.'
        }
      ]
    }
  }
];
