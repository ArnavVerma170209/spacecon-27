'use client'

import React from 'react'
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import Navbar from './Navbar'

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const [isMobile, setIsMobile] = React.useState(false)
  const prefersReducedMotion = useReducedMotion()
  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)')
    const updateIsMobile = () => setIsMobile(mediaQuery.matches)

    updateIsMobile()
    mediaQuery.addEventListener('change', updateIsMobile)
    return () => mediaQuery.removeEventListener('change', updateIsMobile)
  }, [])
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const backgroundY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : isMobile ? 80 : 320],
  )

  return (
    <section ref={sectionRef} className="relative isolate flex min-h-screen w-full justify-center overflow-hidden bg-[#050816]">
      <motion.video
        className="absolute inset-x-0 -top-[30%] z-0 h-[160%] w-full object-cover"
        style={{ y: backgroundY, scale: prefersReducedMotion ? 1 : 1.1 }}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
      >
        <source src="/gradient-bg.webm" type="video/webm" />
      </motion.video>
        <Navbar />

      <div className="relative items-center z-20 flex h-screen w-full max-w-5xl flex-col justify-center px-6 sm:px-8">
        <h1 className="font-hobaeux-semibold text-[#E9E1D0] font-bold text-[clamp(5rem,18vw,15rem)] leading-[0.9] tracking-tighter">
          SpaceCon
        </h1>
        {/* <p className="mt-4 uppercase text-montserrat text-xs font-bold  text-[#E9E1D0] ">
          The astronomy and mathematics annual fest of Nakshatra
        </p> */}
        <div className="mt-8 flex flex-col items-center gap-4 text-xs text-[#E9E1D0] sm:flex-row sm:gap-8">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <span className='font-polymath'>Netaji Subhas University of Technology (NSUT)</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            <span className='font-polymath tracking-wide'>29, 30 &amp; 31 January</span>
          </div>
        </div>
          <div className="flex gap-2 mt-8">
   <button className='inline-flex group items-center gap-1.5 rounded-3xl bg-[#E9E1D0] px-3 py-2 font-polymath text-sm font-medium text-[#967542] transition duration-200 hover:text-mist-800'>
          Events
            <ArrowUpRight className="transition duration-200 group group-hover:rotate-45 size-4" aria-hidden="true" />
          </button>     <button className='inline-flex group items-center gap-1.5 rounded-3xl bg-[#E9E1D0] px-3 py-2 font-polymath text-sm font-medium text-[#967542] transition duration-200 hover:text-mist-800'>
          Whatsapp Group
            <ArrowUpRight className="transition duration-200 group group-hover:rotate-45 size-4" aria-hidden="true" />
          </button>

          </div>

      </div>
    </section>
  )
}

export default Hero