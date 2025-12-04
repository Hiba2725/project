export function toRomanUrdu(text) {
  const urduToRoman = {
    'ا':'a','ب':'b','پ':'p','ت':'t','ٹ':'t','ث':'s','ج':'j','چ':'ch','ح':'h','خ':'kh',
    'د':'d','ڈ':'d','ذ':'z','ر':'r','ڑ':'r','ز':'z','ژ':'zh','س':'s','ش':'sh','ص':'s',
    'ض':'z','ط':'t','ظ':'z','ع':'','غ':'gh','ف':'f','ق':'q','ک':'k','گ':'g','ل':'l',
    'م':'m','ن':'n','و':'o','ہ':'h','ء':'','ی':'y','ے':'e'
  }
  const arabicRange = /[\u0600-\u06FF]/
  if (!arabicRange.test(text)) return text
  let out = ''
  for (const ch of text) out += (urduToRoman[ch] ?? ch)
  return out.replace(/\s+/g, ' ').trim()
}
