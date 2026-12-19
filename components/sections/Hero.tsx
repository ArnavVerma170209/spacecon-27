'use client'

import React from 'react'
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Image from 'next/image'
import { useRef } from 'react'
import Navbar from '../Navbar'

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
  const moonRotation = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : 90],
  )
  const cloudsY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : 24],
  )
  const starLayerOffsets = [distantStarsY, middleStarsY, nearStarsY]

  return (
    <section ref={sectionRef} className="relative z-10 isolate flex  min-h-screen w-full justify-center overflow-hidden bg-background">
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
      <motion.div
        className="pointer-events-none absolute -bottom-[70vw] top-auto -left-[100vw] z-20 w-[220vw] sm:bottom-auto sm:top-[18vw] sm:-left-80 sm:w-[min(100vw,1200px)]"
        style={{ rotate: moonRotation }}
        aria-hidden="true"
      >
        <Image
          src="/moon.png"
          alt=""
          width={1440}
          height={960}
          className="block h-auto w-full max-w-none rotate-45 brightness-[0.25] select-none"
        />
      </motion.div>

      <Image
        src="/astronaut.png"
        alt=""
        width={1332}
        height={1418}
        className="pointer-events-none hidden absolute left-[58%] top-0 z-[80] mt-10 w-[min(80vw,900px)] -translate-x-1/2 select-none lg:block"
        aria-hidden="true"
      />

        <Navbar />

      <div className="relative mx-auto flex h-screen w-full max-w-5xl flex-col items-center justify-center px-6 text-center sm:px-8">
        <h1 className="relative z-30 font-cinzel text-foreground font-bold text-[clamp(4rem,15vw,15rem)] leading-[0.9] tracking-tighter">
          SpaceCon
        </h1>
        {/* <p className="mt-4uppercase max-w-md z-[40] text-montserrat text-xs   text-foreground ">
Lorem Ipsum is simply dummy text of the printing  typesetti industry. Lorem Ipsum has been the industry's standard dumtexer  1966
<br />
<br />

It has survived not only many decades, but also into electronic typesetting, remaining essentially unchanged. It  popularised thanks to these 
        </p> */}
        <div className="relative z-30 mt-4 flex flex-col justify-center gap-2 w-full px-4  text-xs text-foreground">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <span className='font-polymath'>Netaji Subhas University of Technology (NSUT)</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            <span className='font-polymath tracking-wide'>29, 30 &amp; 31 January</span>
          </div>
        </div>
          {/* <div className="relative z-50 mb-4 flex gap-2 mt-6">
   <button className='inline-flex group items-center gap-1.5 rounded-3xl bg-primary px-3 py-2 font-polymath text-sm font-medium text-primary-foreground transition duration-200 hover:text-secondary'>
          Events
            <ArrowUpRight className="transition duration-200 group group-hover:rotate-45 size-4" aria-hidden="true" />
          </button>     <button className='inline-flex group items-center gap-1.5 rounded-3xl bg-primary px-3 py-2 font-polymath text-sm font-medium text-primary-foreground transition duration-200 hover:text-secondary'>
          Whatsapp Group
            <ArrowUpRight className="transition duration-200 group group-hover:rotate-45 size-4" aria-hidden="true" />
          </button>

          </div> */}

      </div>
      <motion.div
        className="pointer-events-none absolute bottom-0 left-1/2 z-[90] w-[200vw] max-w-none -translate-x-1/2 sm:-bottom-[50px] sm:w-[100dvw]"
        style={{ y: cloudsY }}
        aria-hidden="true"
      >
        <Image
          src="/clouds.png"
          alt=""
          width={1333}
          height={800}
          className="block h-auto w-full max-w-none select-none"
        />
      </motion.div>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[95] h-[25dvh]"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, transparent 0%, transparent 90%, #fff 100%)",
        }}
        aria-hidden="true"
      />
    </section>
  )
}

export default Hero