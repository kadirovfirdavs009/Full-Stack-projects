import type { ProblemsetLanguage } from '../types/app';

export interface LanguageOption {
  id: ProblemsetLanguage;
  label: string;
  fileName: string;
  monacoHint: string;
  starterCode: (problemId: string, problemName: string) => string;
}

export const PROBLEMSET_LANGUAGES: LanguageOption[] = [
  {
    id: 'cpp',
    label: 'C++20',
    fileName: 'solution.cpp',
    monacoHint: 'g++ 20',
    starterCode: (id, name) => `// ${id} — ${name}
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Write your solution here

    return 0;
}
`,
  },
  {
    id: 'python',
    label: 'Python 3',
    fileName: 'solution.py',
    monacoHint: 'Python 3.12',
    starterCode: (id, name) => `# ${id} — ${name}
import sys

def solve() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    # Write your solution here


if __name__ == "__main__":
    solve()
`,
  },
  {
    id: 'javascript',
    label: 'JavaScript (Node.js)',
    fileName: 'solution.js',
    monacoHint: 'Node 22',
    starterCode: (id, name) => `// ${id} — ${name}
const fs = require('fs');

function solve(input) {
  const tokens = input.trim().split(/\\s+/);
  if (tokens.length === 0 || tokens[0] === '') return;

  // Write your solution here

}

solve(fs.readFileSync(0, 'utf8'));
`,
  },
  {
    id: 'java',
    label: 'Java 21',
    fileName: 'Main.java',
    monacoHint: 'OpenJDK 21',
    starterCode: (id, name) => `// ${id} — ${name}
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        // Write your solution here

    }
}
`,
  },
  {
    id: 'csharp',
    label: 'C# (.NET)',
    fileName: 'Program.cs',
    monacoHint: '.NET 8',
    starterCode: (id, name) => `// ${id} — ${name}
using System;
using System.Collections.Generic;
using System.Linq;

public class Program {
    public static void Main() {
        // Write your solution here

    }
}
`,
  },
  {
    id: 'go',
    label: 'Go 1.22',
    fileName: 'main.go',
    monacoHint: 'Go 1.22',
    starterCode: (id, name) => `// ${id} — ${name}
package main

import (
\t"bufio"
\t"fmt"
\t"os"
)

func main() {
\tin := bufio.NewReader(os.Stdin)
\tout := bufio.NewWriter(os.Stdout)
\tdefer out.Flush()
\t_ = in

\t// Write your solution here
\tfmt.Fprint(out, "")
}
`,
  },
  {
    id: 'rust',
    label: 'Rust',
    fileName: 'main.rs',
    monacoHint: 'rustc 1.80',
    starterCode: (id, name) => `// ${id} — ${name}
use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let _ = it.next();

    // Write your solution here

}
`,
  },
];

export const LANGUAGE_BY_ID: Record<ProblemsetLanguage, LanguageOption> =
  PROBLEMSET_LANGUAGES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<ProblemsetLanguage, LanguageOption>
  );
