const Trie = require("./trie");
const wordList = require("./wordList");

const trie = new Trie();

// Load all words into Trie
for (let word of wordList) {
  trie.insert(word.toLowerCase());
}

module.exports = trie;
