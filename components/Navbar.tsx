'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { HoverBorderGradient } from './ui/hover-button-gradient'

const links = [
  { href: '/', label: 'Home' },
  { href: '/events', label: 'Events' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact Us' },
]

const mobileLinks = [...links, { href: '/', label: 'Register' }]

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 z-50 flex w-full justify-center">
      <div className="relative isolate mt-4 flex h-18 w-full max-w-5xl items-center justify-between rounded-md px-4 text-white">
        <div
          className="pointer-events-none absolute inset-0 z-0 rounded-md backdrop-blur-lg"
          aria-hidden="true"
        />
        <Link
          href="/"
          className={`relative z-[70] transition-opacity ${isMenuOpen ? 'opacity-0 md:opacity-100' : ''}`}
          aria-label="SpaceCon home"
        >
          <Image
            src="/logo-white-transparent.png"
            height={50}
            width={50}
            alt="SpaceCon"
          />
        </Link>

        <nav className="relative z-10 hidden   gap-x-6 font-polymath text-md font-medium md:flex" aria-label="Main navigation">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className='text-[#E9E1D0]/80 hover:text-[#E9E1D0] transition duration-200'>
              {label}
            </Link>
          ))}
        </nav>

        <HoverBorderGradient
          containerClassName="rounded-full"
          as="button"
          className="relative group z-10 hidden items-center gap-1.5 bg-[#E9E1D0] font-polymath text-sm font-medium text-[#967542] transition duration-200 hover:text-mist-800 lg:inline-flex"

          clockwise={false}
        >
          <span>Register</span>
          <ArrowUpRight className="group-hover:rotate-45 transition duration-200  size-4" aria-hidden="true" />
        </HoverBorderGradient>

        <button
          type="button"
          className={`relative z-[70] rounded-full p-2 transition-colors md:hidden ${isMenuOpen ? 'text-black' : 'text-white'}`}
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

        <div
          className="pointer-events-none fixed -right-8 -top-8 z-[60] size-8 rounded-full text-[#967542]  bg-[#E9E1D0] transition-transform duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] motion-reduce:transition-none md:hidden"
          style={{ transform: `scale(${isMenuOpen ? 100 : 0})` }}
          aria-hidden="true"
        />
        <nav
          id="mobile-navigation"
          className={`fixed inset-0 z-[65] flex w-screen flex-col items-center justify-center gap-5 text-center font-polymath font-medium text-[#967542] md:hidden ${
            isMenuOpen ? 'visible' : 'invisible'
          }`}
          aria-label="Mobile navigation"
          aria-hidden={!isMenuOpen}
        >
          {mobileLinks.map(({ href, label }, index) => (
            <Link
              key={label}
              href={href}
              tabIndex={isMenuOpen ? 0 : -1}
              onClick={() => setIsMenuOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 text-[clamp(2.75rem,12vw,5rem)] leading-tight transition-[opacity,transform] duration-500 motion-reduce:transition-none"
              style={{
                opacity: isMenuOpen ? 1 : 0,
                transform: isMenuOpen ? 'translateY(0)' : 'translateY(1rem)',
                transitionDelay: isMenuOpen ? `${180 + index * 70}ms` : '0ms',
              }}
            >
              {label}
              {label === 'Register' && <ArrowUpRight className="size-5" aria-hidden="true" />}
            </Link>
          ))}
        </nav>
      </div>
    </header>


)
}

export default Navbar
