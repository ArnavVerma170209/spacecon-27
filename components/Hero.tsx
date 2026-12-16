'use client'

import React from 'react'
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Image from 'next/image'
import { useRef } from 'react'
import Navbar from './Navbar'

const createStars = (count: number, seed: number, minSize: number, maxSize: number) => {
  // lmao ts is pure copilot 
  let state = seed
  const random = () => {
    state = (state * 48271) % 2147483647
    return (state - 1) / 2147483646
  }

  return Array.from({ length: count }, (_, index) => ({
    x: random() * 100,
    y: random() * 100,
    size: minSize + random() * (maxSize - minSize),
    delay: random() * -6,
    twinkles: index % 5 === 0,
  }))
}

const STAR_LAYERS = [
  { id: 'distant', stars: createStars(140, 1043, 0.8, 1.3), duration: '150s', parallax: 12 },
  { id: 'middle', stars: createStars(90, 2099, 1, 1.8), duration: '95s', parallax: 22 },
  { id: 'near', stars: createStars(50, 4211, 1.4, 2.4), duration: '58s', parallax: 34 },
]

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const distantStarsY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : STAR_LAYERS[0].parallax],
  )
  const middleStarsY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : STAR_LAYERS[1].parallax],
  )
  const nearStarsY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : STAR_LAYERS[2].parallax],
  )
  const starLayerOffsets = [distantStarsY, middleStarsY, nearStarsY]

  return (
    <section ref={sectionRef} className="relative isolate flex min-h-screen w-full justify-center overflow-hidden bg-background">
      {STAR_LAYERS.map((layer, layerIndex) => (
        <motion.div
          key={layer.id}
          className="pointer-events-none absolute inset-x-0 top-0 h-[200%]"
          style={{ y: starLayerOffsets[layerIndex], zIndex: layerIndex }}
          aria-hidden="true"
        >
          <div className="hero-starfield" style={{ animationDuration: layer.duration }}>
            {layer.stars.map((star, index) => (
              <React.Fragment key={index}>
                {[0, 1].map((repeat) => (
                  <span
                    key={repeat}
                    className={`hero-star${star.twinkles ? ' hero-star--twinkle' : ''}`}
                    style={{
                      left: `${star.x}%`,
                      top: `${star.y / 2 + repeat * 50}%`,
                      width: `${star.size}px`,
                      height: `${star.size}px`,
                      opacity: 0.4 + (star.size / 2.4) * 0.5,
                      animationDelay: `${star.delay}s`,
                    }}
                  />
                ))}
              </React.Fragment>
            ))}
          </div>
        </motion.div>
      ))}
      <Image
        src="/moon.png"
        alt=""
        width={1440}
        height={960}
        className="pointer-events-none absolute -bottom-[8vh] left-1/2 z-20 h-auto w-[min(80vw,600px)] -translate-x-1/2 select-none sm:-bottom-[20vh] sm:w-[min(55vw,600px)]"
        aria-hidden="true"
      />
      <Image
        src="/astronaut.png"
        alt=""
        width={541}
        height={626}
        className="pointer-events-none absolute left-1/2 top-[15%] z-60 hidden w-[min(30vw,340px)] -translate-x-1/2 drop-shadow-[0_12px_28px_rgba(255,255,255,0.16)] select-none lg:block"
        aria-hidden="true"
      />
        <Navbar />

      <div className="relative items-center flex h-screen w-full max-w-5xl flex-col justify-center px-6 sm:px-8">
        <h1 className="relative z-30 font-hobaeux-semibold text-foreground font-bold text-[clamp(5rem,18vw,15rem)] leading-[0.9] tracking-tighter">
          SpaceCon
        </h1>
        {/* <p className="mt-4 uppercase text-montserrat text-xs font-bold  text-foreground ">
          The astronomy and mathematics annual fest of Nakshatra
        </p> */}
        <div className="relative z-30 mt-4 flex flex-col items-center gap-4 text-xs text-foreground sm:flex-row sm:gap-8">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <span className='font-polymath'>Netaji Subhas University of Technology (NSUT)</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            <span className='font-polymath tracking-wide'>29, 30 &amp; 31 January</span>
          </div>
        </div>
          <div className="relative z-50 mb-4 flex gap-2 mt-4">
   <button className='inline-flex group items-center gap-1.5 rounded-3xl bg-primary px-3 py-2 font-polymath text-sm font-medium text-primary-foreground transition duration-200 hover:text-secondary'>
          Events
            <ArrowUpRight className="transition duration-200 group group-hover:rotate-45 size-4" aria-hidden="true" />
          </button>     <button className='inline-flex group items-center gap-1.5 rounded-3xl bg-primary px-3 py-2 font-polymath text-sm font-medium text-primary-foreground transition duration-200 hover:text-secondary'>
          Whatsapp Group
            <ArrowUpRight className="transition duration-200 group group-hover:rotate-45 size-4" aria-hidden="true" />
          </button>

          </div>

      </div>
    </section>
  )
}

export default Hero