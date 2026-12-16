/**
 * Metni Türkçe kurallarına göre küçük harfe çevirir ("İstanbul" → "istanbul", "I" → "ı").
 *
 * Varsayılan `toLowerCase()` "İ" harfini "i̇" (i + birleşik nokta, U+0307) yapar. Bu yüzden
 * "ist" araması "İstanbul" ile, "ibr" araması "İbrahim" ile eşleşmez ve "İzmir" / "izmir"
 * farklı öneriler sayılır. Karşılaştırmalarda bu fonksiyon kullanılmalı.
 */
export function trLower(value: string): string {
  return value.toLocaleLowerCase('tr-TR');
}

/** Metni Türkçe kurallarına göre büyük harfe çevirir ("i" → "İ", "ı" → "I"). */
export function trUpper(value: string): string {
  return value.toLocaleUpperCase('tr-TR');
}
