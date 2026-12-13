import React from 'react'
import Navbar from './Navbar'

const Hero = () => {
  return (
    <>
    <div
    style={{
        backgroundImage: "linear-gradient(rgba(4, 7, 20, 0.58), rgba(4, 7, 20, 0.58)), url('/hero-star-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center center"
    }} className="h-screen flex w-full justify-center ">
        <Navbar />
        <div className="h-full w-full max-w-5xl flex flex-col justify-center  ">
          <div className="text-[60px] xl:text-[160px] font-aresink font-bold text-white">SpaceCon</div>
          <div className="max-w-lg text-sm text-white mt-2 ">Lorem Ipsum is simply dummy text of the printing  typesetti industry. Lorem Ipsum has been the industry's standard dumtexer  1966,    en designers at Letraset and  at St BrideLibrary in London, tooic  translation and scrambled it  make 
<br /> <br /> 
It has survived not only many decades, but also into electronic typesetting, remaining essentially unchanged. It  popularised thanks to these sheets and more recently e like Aldus PageMaker and Microsoft Word including versions of Lorem Ipsum.</div>
          </div> 
    </div>
    </>
  )
}

export default Hero