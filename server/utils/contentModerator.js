class ContentModerator {
  static BANNED_WORDS = [
    // Add inappropriate words here
    "spam",
    "scam",
    // This would be expanded with actual moderation terms
  ]

  static moderateText(text) {
    if (!text) return { isClean: true, flaggedWords: [] }

    const flaggedWords = []
    const lowerText = text.toLowerCase()

    for (const word of this.BANNED_WORDS) {
      if (lowerText.includes(word.toLowerCase())) {
        flaggedWords.push(word)
      }
    }

    return {
      isClean: flaggedWords.length === 0,
      flaggedWords,
      cleanedText: this.cleanText(text, flaggedWords),
    }
  }

  static cleanText(text, flaggedWords) {
    let cleanedText = text

    for (const word of flaggedWords) {
      const regex = new RegExp(word, "gi")
      cleanedText = cleanedText.replace(regex, "*".repeat(word.length))
    }

    return cleanedText
  }

  static async moderatePost(postData) {
    const textModeration = this.moderateText(postData.content?.text)

    return {
      isApproved: textModeration.isClean,
      flaggedContent: textModeration.flaggedWords,
      moderatedContent: {
        ...postData,
        content: {
          ...postData.content,
          text: textModeration.cleanedText,
        },
      },
    }
  }
}

module.exports = ContentModerator
