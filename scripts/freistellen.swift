// Stellt den Hauptgegenstand eines Fotos frei (transparenter Hintergrund), nur mit macOS-Bordmitteln (Vision, ab macOS 14).
// Aufruf: swift scripts/freistellen.swift <zielordner> <foto1> <foto2> …   → <zielordner>/<name>.png
import Foundation
import Vision
import CoreImage
import ImageIO
let a = CommandLine.arguments
guard a.count > 2 else { print("Aufruf: swift freistellen.swift <zielordner> <fotos…>"); exit(1) }
let ctx = CIContext()
for f in a.dropFirst(2) {
  let url = URL(fileURLWithPath: f)
  guard let q = CGImageSourceCreateWithURL(url as CFURL, nil), let bild = CGImageSourceCreateImageAtIndex(q, 0, nil) else { print("nicht lesbar: \(f)"); continue }
  let h = VNImageRequestHandler(cgImage: bild)
  let r = VNGenerateForegroundInstanceMaskRequest()
  do {
    try h.perform([r])
    guard let e = r.results?.first else { print("kein Gegenstand erkannt: \(url.lastPathComponent)"); continue }
    let puffer = try e.generateMaskedImage(ofInstances: e.allInstances, from: h, croppedToInstancesExtent: true)
    let ci = CIImage(cvPixelBuffer: puffer)
    let ziel = URL(fileURLWithPath: a[1]).appendingPathComponent(url.deletingPathExtension().lastPathComponent + ".png")
    try ctx.writePNGRepresentation(of: ci, to: ziel, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
    print("ok \(url.lastPathComponent) \(Int(ci.extent.width))x\(Int(ci.extent.height)) Teile: \(e.allInstances.count)")
  } catch { print("Fehler \(url.lastPathComponent): \(error)") }
}
