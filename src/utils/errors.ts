export function badRequest(res: any, message = "Bad request") {
  return res.status(400).json({ error: message });
}
