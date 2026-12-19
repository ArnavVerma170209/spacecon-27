import React from 'react'

const About = () => {
  return (
    <section
      className="relative z-0 h-[140dvh] w-full bg-cover flex justify-center bg-center bg-no-repeat text-black"
      style={{ backgroundImage: "url('/background/wind.jpg')" }}
    >
        <div className="max-w-4xl w-full flex justify-end items-center h-full ">

    <div className='z-0 backdrop-blur-xl bg-black/5 mx-4 lg:mx-0 flex flex-col gap-4 rounded-3xl border text-white border-white/20 lg:w-lg px-6 py-4 h-max'>

  <p className='text-4xl font-cinzel'>About SpaceCon</p>
  <p>Lorem Ipsum is simply dummy text of the printing  typesetti industry. Lorem Ipsum has been the industry's standard dumtexer  1966,    en designers at Letraset and  at St BrideLibrary in London, tooic  translation and scrambled it  make 
<br />
<br />
It has survived not only many decades, but also into electronic typesetting, remaining essentially unchanged. It  popularised thanks to these sheets and more recently e like Aldus PageMaker and Microsoft Word including versions of Lorem Ipsum.</p>
    </div>

        </div>

    </section>
  )
}

export default About