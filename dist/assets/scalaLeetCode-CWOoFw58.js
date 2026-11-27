import{l as e}from"./index-jJFmLdl-.js";/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t=[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]],o=e("check",t);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a=[["path",{d:"m18 16 4-4-4-4",key:"1inbqp"}],["path",{d:"m6 8-4 4 4 4",key:"15zrgr"}],["path",{d:"m14.5 4-5 16",key:"e7oirm"}]],s=e("code-xml",a);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]],c=e("copy",n);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r=[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]],u=e("external-link",r),p=[{id:1207,slug:"1207-unique-number-of-occurrences",title:"Unique Number of Occurrences",difficulty:"Easy",leetcodeUrl:"https://leetcode.com/problems/unique-number-of-occurrences/",category:"Arrays & Hashing",tags:["Array","Hash Table","Counting"],scalaConcepts:["groupBy(identity)","values","map","distinct","Immutability"],summary:"Given an array of integers arr, return true if the number of occurrences of each value in the array is unique, or false otherwise.",solutionCode:`object Solution {
    def uniqueOccurrences(arr: Array[Int]): Boolean = {
        val freq = arr.groupBy(identity).values.map(_.size).toList
        freq.size == freq.distinct.size
    }
}`,timeComplexity:"O(N)",spaceComplexity:"O(N)",githubIssueNumber:1,explanation:{approach:"Leverage functional transformations in Scala to count item frequencies without mutable state, then verify if frequency counts contain duplicates.",keyPoints:["groupBy(identity) groups identical array elements into a Map[Int, Array[Int]] where the key is the integer and value is the grouped items.","values.map(_.size) extracts the occurrence counts directly into an iterable of frequencies.","distinct removes duplicate frequencies; comparing freq.size with freq.distinct.size provides an immediate boolean check."],walkthrough:[{step:"Group elements by value",codeSnippet:"arr.groupBy(identity)",details:"For input arr = Array(1, 2, 2, 1, 1, 3), grouping with identity produces Map(1 -> Array(1, 1, 1), 2 -> Array(2, 2), 3 -> Array(3))."},{step:"Compute frequencies",codeSnippet:".values.map(_.size).toList",details:"Extracts the sizes of each grouped array: List(3, 2, 1)."},{step:"Check uniqueness",codeSnippet:"freq.size == freq.distinct.size",details:"Compares total counts with deduplicated counts. If every count is distinct, sizes match and return true."}]}},{id:1,slug:"1-two-sum",title:"Two Sum",difficulty:"Easy",leetcodeUrl:"https://leetcode.com/problems/two-sum/",category:"Arrays & Hashing",tags:["Array","Hash Table"],scalaConcepts:["zipWithIndex","foldLeft","Pattern Matching","Option / Some / None","Immutable Map"],summary:"Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution.",solutionCode:`object Solution {
    def twoSum(nums: Array[Int], target: Int): Array[Int] = {
        nums.zipWithIndex
            .foldLeft((Map.empty[Int, Int], Option.empty[Array[Int]])) {
                case ((seen, result), (num, index)) =>
                    result match {
                        case Some(_) => (seen, result)

                        case None =>
                            seen.get(target - num) match {
                                case Some(prevIndex) =>
                                    (seen, Some(Array(prevIndex, index)))

                                case None =>
                                    (seen + (num -> index), None)
                            }
                    }
            }._2.getOrElse(Array.empty[Int])
    }
}`,timeComplexity:"O(N)",spaceComplexity:"O(N)",githubIssueNumber:2,explanation:{approach:"Single-pass functional fold over zipped index pairs, maintaining an accumulator tuple (seenMap, foundResultOption) with pattern matching for clean railway-oriented control flow.",keyPoints:["nums.zipWithIndex pairs every element with its 0-based array index without imperative index loops.","foldLeft carries an accumulator of (seen: Map[Int, Int], result: Option[Array[Int]]) cleanly eliminating mutable variables.","Pattern matching on result short-circuits further updates once the pair is found (case Some(_) => (seen, result)).","Pattern matching on seen.get(target - num) handles complement presence gracefully with Some(prevIndex) vs None."],walkthrough:[{step:"Pair elements with indices",codeSnippet:"nums.zipWithIndex",details:"Transforms Array(2, 7, 11, 15) into Array((2, 0), (7, 1), (11, 2), (15, 3))."},{step:"Check existing match in accumulator",codeSnippet:"result match { case Some(_) => ... case None => ... }",details:"If a valid answer was already stored in earlier iterations, keep carrying it forward."},{step:"Lookup required complement in immutable Map",codeSnippet:"seen.get(target - num) match { case Some(prevIndex) => ... }",details:"For target = 9 and current element 7 at index 1: lookup 9 - 7 = 2. Found prevIndex = 0! Produce Some(Array(0, 1))."},{step:"Extract result",codeSnippet:"._2.getOrElse(Array.empty[Int])",details:"Extracts the second tuple element (the Option[Array[Int]]) and defaults safely to an empty array if not found."}]}}];export{s as C,u as E,p as S,o as a,c as b};
