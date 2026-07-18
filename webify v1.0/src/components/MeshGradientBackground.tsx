import { motion } from "motion/react";

export default function MeshGradientBackground() {
  return (
    <div id="mesh-gradient-bg" className="fixed inset-0 -z-50 overflow-hidden bg-[#020105]">
      {/* Mesh Blob 1 */}
      <motion.div
        className="absolute w-[450px] h-[450px] rounded-full bg-purple-900/35 blur-[120px]"
        animate={{
          x: [-50, 100, -100, -50],
          y: [-100, 200, 50, -100],
          scale: [1, 1.2, 0.9, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          top: "10%",
          left: "15%",
        }}
      />

      {/* Mesh Blob 2 */}
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full bg-indigo-900/30 blur-[130px]"
        animate={{
          x: [100, -150, 150, 100],
          y: [150, -100, 100, 150],
          scale: [1.1, 0.8, 1.2, 1.1],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          bottom: "15%",
          right: "10%",
        }}
      />

      {/* Mesh Blob 3 */}
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full bg-fuchsia-950/25 blur-[110px]"
        animate={{
          x: [-120, 120, -50, -120],
          y: [120, -120, -50, 120],
          scale: [0.9, 1.1, 0.85, 0.9],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          bottom: "10%",
          left: "25%",
        }}
      />

      {/* Mesh Blob 4 (Slight purple ambient light in center-top) */}
      <motion.div
        className="absolute w-[600px] h-[300px] rounded-full bg-purple-950/15 blur-[140px]"
        animate={{
          opacity: [0.4, 0.7, 0.4],
          scale: [1, 1.15, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          top: "0%",
          left: "35%",
        }}
      />

      {/* Grid Overlay for technical vibe */}
      <div 
        id="bg-grid-overlay" 
        className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] opacity-40"
      />

      {/* Vignette effect */}
      <div 
        id="bg-vignette" 
        className="absolute inset-0 bg-radial-[circle_at_center,transparent_30%,rgba(0,0,0,0.85)_100%]"
      />
    </div>
  );
}
