/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeroScene, DigitalCoreScene } from './components/QuantumScene';
import { VideoTimelineDiagram, DevWorkflowDiagram, DesignImpactChart, BackgroundTimeline, CodeBackground, DesignBackground } from './components/Diagrams';
import { ArrowDown, Menu, X, Send, Layout, Code, Video, Info, PenTool, Mail } from 'lucide-react';

const NavIconBtn = ({ href, icon: Icon, text, onClick, isCta = false }: { href: string, icon: any, text: string, onClick: (e: React.MouseEvent) => void, isCta?: boolean }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <a
      href={href}
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-300 cursor-pointer group relative overflow-hidden ${
        isCta 
          ? 'bg-stone-900 text-white hover:bg-stone-800 shadow-sm ml-2' 
          : 'hover:bg-stone-100/80 text-stone-600'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`relative z-10 transition-colors ${isCta ? 'text-white' : 'text-stone-500 group-hover:text-nobel-gold'}`}>
        <Icon size={18} />
      </div>
      <AnimatePresence>
        {isHovered && (
          <motion.span
            initial={{ width: 0, opacity: 0, x: -10 }}
            animate={{ width: "auto", opacity: 1, x: 0 }}
            exit={{ width: 0, opacity: 0, x: -10 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className={`font-medium text-sm uppercase tracking-wide whitespace-nowrap ${isCta ? 'text-white' : 'text-stone-800'}`}
          >
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </a>
  );
};

const SkillCard = ({ title, items, delay, icon, onHover }: { title: string, items: string[], delay: string, icon: React.ReactNode, onHover?: (val: boolean) => void }) => {
  return (
    <div 
        onMouseEnter={() => onHover?.(true)}
        onMouseLeave={() => onHover?.(false)}
        className="flex flex-col group animate-fade-in-up items-center p-8 bg-white rounded-xl border border-stone-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 w-full max-w-xs hover:border-nobel-gold/50 z-10" 
        style={{ animationDelay: delay }}
    >
      <div className="mb-4 text-stone-400 group-hover:text-nobel-gold transition-colors">
        {icon}
      </div>
      <h3 className="font-serif text-2xl text-stone-900 text-center mb-3">{title}</h3>
      <div className="w-12 h-0.5 bg-nobel-gold mb-6 opacity-60 group-hover:w-20 transition-all"></div>
      <ul className="space-y-2 text-center">
        {items.map((item, i) => (
             <li key={i} className="text-sm text-stone-600 font-medium tracking-wide uppercase">{item}</li>
        ))}
      </ul>
    </div>
  );
};

const StrikethroughText = ({ children }: { children: React.ReactNode }) => {
  return (
    <span className="relative inline-block">
      <span className="relative z-10">{children}</span>
      <motion.span 
        className="absolute left-0 top-1/2 h-[2px] bg-stone-800 w-full -translate-y-1/2 pointer-events-none z-20 opacity-80"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: [0, 1, 1, 0] }}
        transition={{ 
            duration: 4, 
            times: [0, 0.1, 0.9, 1], 
            repeat: Infinity,
            repeatDelay: 1,
            ease: "easeInOut" 
        }}
        style={{ originX: 0 }}
      />
    </span>
  );
};

const App: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [heroMode, setHeroMode] = useState<'text' | 'icons'>('text');
  const [designPortal, setDesignPortal] = useState(false);
  const [techPortal, setTechPortal] = useState(false);
  const [hoveredSkill, setHoveredSkill] = useState<'video' | 'code' | 'design' | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
        setHeroMode(prev => prev === 'text' ? 'icons' : 'text');
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F8F4] text-stone-800 selection:bg-nobel-gold selection:text-white">
      
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#F9F8F4]/90 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'}`}>
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-8 h-8 bg-nobel-gold rounded-full flex items-center justify-center text-white font-serif font-bold text-xl shadow-sm pb-1 lowercase">n</div>
            <span className={`font-serif font-bold text-lg tracking-wide transition-opacity ${scrolled ? 'opacity-100' : 'opacity-0 md:opacity-100'}`}>
              neTelman <span className="font-normal text-stone-500">nePortfolio</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-1 text-sm font-medium tracking-wide text-stone-600">
            <NavIconBtn href="#intro" icon={Info} text="не Инфо" onClick={scrollToSection('intro')} />
            <NavIconBtn href="#video" icon={Video} text="не Видео" onClick={scrollToSection('video')} />
            <NavIconBtn href="#dev" icon={Code} text="не Код" onClick={scrollToSection('dev')} />
            <NavIconBtn href="#design" icon={PenTool} text="не Дизайн" onClick={scrollToSection('design')} />
            <NavIconBtn href="#contact" icon={Mail} text="не Контакты" onClick={scrollToSection('contact')} />
            
            <div className="w-px h-6 bg-stone-300 mx-2"></div>

            <NavIconBtn 
              href="#contact" 
              icon={Send} 
              text="не Стесняться" 
              onClick={scrollToSection('contact')} 
              isCta 
            />
          </div>

          <button className="md:hidden text-stone-900 p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-[#F9F8F4] flex flex-col items-center justify-center gap-8 text-xl font-serif animate-fade-in">
            <a href="#intro" onClick={scrollToSection('intro')} className="hover:text-nobel-gold transition-colors cursor-pointer uppercase">не Обо мне</a>
            <a href="#video" onClick={scrollToSection('video')} className="hover:text-nobel-gold transition-colors cursor-pointer uppercase">не Видео</a>
            <a href="#dev" onClick={scrollToSection('dev')} className="hover:text-nobel-gold transition-colors cursor-pointer uppercase">не Разработка</a>
            <a href="#design" onClick={scrollToSection('design')} className="hover:text-nobel-gold transition-colors cursor-pointer uppercase">не Дизайн</a>
            <a 
              href="#contact" 
              onClick={scrollToSection('contact')}
              className="px-6 py-3 bg-stone-900 text-white rounded-full shadow-lg cursor-pointer"
            >
              не Связываться
            </a>
        </div>
      )}

      {/* Hero Section */}
      <header className="relative h-screen flex items-center justify-center overflow-hidden pointer-events-none">
        <HeroScene />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(249,248,244,0.92)_0%,rgba(249,248,244,0.6)_50%,rgba(249,248,244,0.3)_100%)]" />

        <div className="relative z-10 container mx-auto px-6 text-center pointer-events-none">
          <div className="inline-block mb-4 px-3 py-1 border border-nobel-gold text-nobel-gold text-xs tracking-[0.2em] uppercase font-bold rounded-full backdrop-blur-sm bg-white/30 pointer-events-auto">
            ne Portfolio • 2025
          </div>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-9xl font-medium leading-tight md:leading-[0.9] mb-8 text-stone-900 drop-shadow-sm pointer-events-auto">
            neТельман <br/>
            <div className="h-12 flex items-center justify-center mt-6 relative w-full">
                <AnimatePresence mode="wait">
                    {heroMode === 'text' ? (
                        <motion.span 
                            key="text"
                            initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
                            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                            exit={{ opacity: 0, y: -10, filter: 'blur(5px)' }}
                            transition={{ duration: 0.5 }}
                            className="italic font-normal text-stone-600 text-2xl md:text-4xl absolute"
                        >
                            не Видео • не Разработка • не Дизайн
                        </motion.span>
                    ) : (
                        <motion.div 
                            key="icons"
                            initial={{ opacity: 0, scale: 0.8, filter: 'blur(5px)' }}
                            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                            exit={{ opacity: 0, scale: 0.8, filter: 'blur(5px)' }}
                            transition={{ duration: 0.5 }}
                            className="flex items-center gap-8 text-stone-400 absolute"
                        >
                            <Video size={36} strokeWidth={1.5} />
                            <Code size={36} strokeWidth={1.5} />
                            <PenTool size={36} strokeWidth={1.5} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
          </h1>
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-stone-700 font-light leading-relaxed mb-12">
            Помогаю брендам, экспертам и проектам: собираю сайты, монтирую видео и оформляю визуал так, чтобы по вам не проходили мимо.
          </p>
          
          <div className="flex justify-center">
             <a href="#intro" onClick={scrollToSection('intro')} className="group flex flex-col items-center gap-2 text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors cursor-pointer">
                <span>не Подробности</span>
                <span className="p-2 border border-stone-300 rounded-full group-hover:border-stone-900 transition-colors bg-white/50">
                    <ArrowDown size={16} />
                </span>
             </a>
          </div>
        </div>
      </header>
      <main>
        {/* Introduction */}
        <section id="intro" className="py-24 bg-white">
          <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
            <div className="md:col-span-4">
              <div className="inline-block mb-3 text-xs font-bold tracking-widest text-stone-500 uppercase">не биография</div>
              <h2 className="font-serif text-4xl mb-6 leading-tight text-stone-900"><StrikethroughText>Отрицание</StrikethroughText> как стиль</h2>
              <div className="w-16 h-1 bg-nobel-gold mb-6"></div>
            </div>
            <div className="md:col-span-8 text-lg text-stone-600 leading-relaxed space-y-6">
              <p>
                <span className="text-5xl float-left mr-3 mt-[-8px] font-serif text-nobel-gold">n</span>eТельман — это неслучайный хаос. Меня зовут Тельман, я занимаюсь видео, разработкой и дизайном и собрал это в один аккуратный сервис без лишнего официоза.
              </p>
              <p>
                Я не частичный специалист: закрываю монтаж, код и дизайн, чтобы у вас был один человек, который понимает проект целиком и говорит с вами по-человечески.
              </p>
            </div>
          </div>
        </section>

        {/* Video Section */}
        <section id="video" className="py-24 bg-white border-t border-stone-100">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-100 text-stone-600 text-xs font-bold tracking-widest uppercase rounded-full mb-6 border border-stone-200">
                            <Video size={14}/> nePRODUCTION
                        </div>
                        <h2 className="font-serif text-4xl md:text-5xl mb-6 text-stone-900">не Сырой видеомонтаж</h2>
                        <p className="text-lg text-stone-600 mb-6 leading-relaxed">
                           Делаю монтаж для YouTube, Shorts и Reels: структура, динамика и аккуратный звук, чтобы ролики досматривали, подписывались и переходили по ссылкам.
                        </p>
                        <ul className="space-y-4 text-stone-700 mb-8">
                            <li className="flex items-center gap-3">
                                <div className="w-2 h-2 bg-nobel-gold rounded-full"></div>
                                <span><strong>Shorts & Reels:</strong> Вертикальные ролики под ленту и рекомендации: быстрый темп, понятные мысли, субтитры и акценты, чтобы видео не пролистывали.</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-2 h-2 bg-nobel-gold rounded-full"></div>
                                <span><strong>YouTube:</strong> Длинные ролики с внятной структурой: ритм, врезки, графика и логика повествования, чтобы зритель оставался до конца выпуска.</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-2 h-2 bg-nobel-gold rounded-full"></div>
                                <span><strong>Sound Design:</strong> Музыка, паузы и звуковые акценты, которые поддерживают историю и эмоцию, а не мешают им.</span>
                            </li>
                        </ul>
                    </div>
                    <div className="flex justify-center">
                        <VideoTimelineDiagram />
                    </div>
                </div>
            </div>
        </section>

        {/* Development Section */}
        <section id="dev" className="py-24 bg-stone-900 text-stone-100 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="w-96 h-96 rounded-full bg-stone-600 blur-[100px] absolute top-[-100px] left-[-100px]"></div>
                <div className="w-96 h-96 rounded-full bg-nobel-gold blur-[100px] absolute bottom-[-100px] right-[-100px]"></div>
            </div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                     <div className="order-2 lg:order-1 flex justify-center">
                        <DevWorkflowDiagram />
                     </div>
                     <div className="order-1 lg:order-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-800 text-nobel-gold text-xs font-bold tracking-widest uppercase rounded-full mb-6 border border-stone-700">
                            <Code size={14}/> neDEVELOPMENT
                        </div>
                        <h2 className="font-serif text-4xl md:text-5xl mb-6 text-white">не Сырые сайты и боты</h2>
                        <p className="text-lg text-stone-400 mb-6 leading-relaxed">
                            Собираю рабочие сайты, мини-приложения и ботов без лишней сложности. Не частичные решения, а законченная механика под вашу задачу.
                        </p>
                         <ul className="space-y-4 text-stone-300 mb-8">
                            <li className="flex items-center gap-3">
                                <span className="text-nobel-gold font-mono">01.</span>
                                <span><strong>Telegram Mini Apps:</strong> Мини-приложения внутри Telegram: заявки, квизы, личные кабинеты и сервисы в одном привычном интерфейсе.</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="text-nobel-gold font-mono">02.</span>
                                <span><strong>Websites:</strong> Сайты на Tilda, React или HTML/CSS, которые ясно объясняют, кто вы, что делаете и куда человеку нажать дальше.</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="text-nobel-gold font-mono">03.</span>
                                <span><strong>Automation:</strong> Боты и простые автоматизации, которые берут на себя рутину: ответы на типовые вопросы, напоминания, рассылки.</span>
                            </li>
                        </ul>
                     </div>
                </div>
            </div>
        </section>

        {/* Design Section */}
        <section id="design" className="py-24 bg-[#F9F8F4] relative overflow-visible">
            {/* Portal Overlay */}
            <motion.div 
               className="absolute inset-0 bg-stone-900 z-0 pointer-events-none"
               style={{ top: '-100%', height: '200%' }}
               initial={{ clipPath: "circle(0% at 50% 150%)" }} 
               animate={{ clipPath: designPortal ? "circle(200% at 50% 150%)" : "circle(0% at 50% 150%)" }}
               transition={{ duration: 0.8, ease: "easeInOut" }}
            />

            <div className="container mx-auto px-6 relative z-10">
                <div className="max-w-4xl mx-auto text-center mb-12">
                    <div className={`inline-block mb-3 text-xs font-bold tracking-widest uppercase transition-colors duration-500 ${designPortal ? 'text-stone-400' : 'text-stone-500'}`}>neDESIGN</div>
                    <h2 className={`font-serif text-4xl md:text-5xl mb-6 transition-colors duration-500 ${designPortal ? 'text-white' : 'text-stone-900'}`}>не Сухой графический дизайн</h2>
                    <p className={`text-lg leading-relaxed transition-colors duration-500 ${designPortal ? 'text-stone-300' : 'text-stone-600'}`}>
                        Создаю обложки, логотипы и карточки товаров в стиле «не сухой, не случайный дизайн» — визуал, который узнают, запоминают и по которому кликают.
                    </p>
                </div>
                <div className="max-w-4xl mx-auto">
                    <DesignImpactChart onHover={setDesignPortal} />
                </div>
            </div>
        </section>

        {/* Tech Impact Section */}
        <section className="py-24 bg-white border-t border-stone-200 relative overflow-visible">
             {/* Portal Overlay with 3D Scene inside */}
             <motion.div 
               className="absolute inset-0 bg-[#1a1a1a] z-0 pointer-events-none"
               initial={{ clipPath: "inset(10% 60% 10% 5% round 20px)" }} 
               animate={{ clipPath: techPortal ? "inset(0% 0% 0% 0% round 0px)" : "inset(10% 60% 10% 5% round 20px)" }} // Rectangular portal
               transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
             >
                <DigitalCoreScene />
             </motion.div>

             <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-12 relative z-10">
                <div className="md:col-span-5 relative">
                    <div 
                        className="aspect-square rounded-xl relative cursor-pointer" // Invisible trigger
                        onMouseEnter={() => setTechPortal(true)}
                        onMouseLeave={() => setTechPortal(false)}
                    >
                        <div className={`absolute bottom-4 left-0 right-0 text-center text-xs font-serif italic pointer-events-none transition-colors duration-500 ${techPortal ? 'text-stone-600' : 'text-stone-400'}`}>neVisualization</div>
                    </div>
                </div>
                <div className="md:col-span-7 flex flex-col justify-center">
                    <div className={`inline-block mb-3 text-xs font-bold tracking-widest uppercase transition-colors duration-500 ${techPortal ? 'text-stone-400' : 'text-stone-500'}`}>neWHY ME?</div>
                    <h2 className={`font-serif text-4xl mb-6 transition-colors duration-500 ${techPortal ? 'text-white' : 'text-stone-900'}`}>не Частичный подход</h2>
                    <p className={`text-lg mb-6 leading-relaxed transition-colors duration-500 ${techPortal ? 'text-stone-300' : 'text-stone-600'}`}>
                        Вместо набора разрозненных подрядчиков — один человек, который держит в голове и видео, и сайт, и визуал. Это не частичный подход, а цельная картинка вашего проекта.
                    </p>
                    <p className={`text-lg mb-8 leading-relaxed transition-colors duration-500 ${techPortal ? 'text-stone-300' : 'text-stone-600'}`}>
                        Общение живое и небюрократичное: обсуждаем на человеческом языке, быстро согласуем и аккуратно доводим до результата.
                    </p>
                    
                    <div className={`p-6 border border-l-4 rounded-lg transition-all duration-500 ${techPortal ? 'bg-stone-800/50 border-stone-700 border-l-nobel-gold' : 'bg-[#F9F8F4] border-stone-200 border-l-nobel-gold'}`}>
                        <p className={`font-serif italic text-xl mb-2 transition-colors duration-500 ${techPortal ? 'text-stone-200' : 'text-stone-800'}`}>
                            "Качество — это когда относишься к чужому проекту как к своему. С вашими работаю именно так."
                        </p>
                    </div>
                </div>
             </div>
        </section>

        {/* Skills / Services Grid */}
        <section className="py-24 bg-[#F5F4F0] border-t border-stone-300 relative overflow-hidden">
           {/* Background Effects */}
           {/* Persistent Backgrounds - Always mounted so animations run continuously */}
           <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
               <div className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${hoveredSkill === 'video' ? 'opacity-100' : 'opacity-0'}`}>
                   <BackgroundTimeline />
               </div>
               <div className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${hoveredSkill === 'code' ? 'opacity-100' : 'opacity-0'}`}>
                   <CodeBackground />
               </div>
               <div className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${hoveredSkill === 'design' ? 'opacity-100' : 'opacity-0'}`}>
                   <DesignBackground />
               </div>
           </div>

           <div className="container mx-auto px-6 relative z-10">
                <div className="text-center mb-16">
                    <div className="inline-block mb-3 text-xs font-bold tracking-widest text-stone-500 uppercase">НЕ НАВЫКИ</div>
                    <h2 className="font-serif text-3xl md:text-5xl mb-4 text-stone-900">не Мой стек</h2>
                    <p className="text-stone-500 max-w-2xl mx-auto">Инструменты, в которых я достаточно глубоко посидел, чтобы собирать рабочие проекты, а не только красивые концепты.</p>
                </div>
                
                <div className="flex flex-col md:flex-row gap-8 justify-center items-stretch flex-wrap">
                    <SkillCard 
                        title="не Видео" 
                        items={["Premiere Pro", "After Effects", "CapCut", "DaVinci Resolve"]}
                        delay="0s" 
                        icon={<Video size={32} />}
                        onHover={(val) => setHoveredSkill(val ? 'video' : null)}
                    />
                    <SkillCard 
                        title="не Код" 
                        items={["React / JS", "Python / Aiogram", "HTML / CSS", "Telegram API"]}
                        delay="0.1s" 
                        icon={<Code size={32} />}
                        onHover={(val) => setHoveredSkill(val ? 'code' : null)}
                    />
                    <SkillCard 
                        title="не Дизайн" 
                        items={["Figma", "Photoshop", "Illustrator", "Blender"]}
                        delay="0.2s" 
                        icon={<Layout size={32} />}
                        onHover={(val) => setHoveredSkill(val ? 'design' : null)}
                    />
                </div>
           </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-24 bg-stone-900 text-stone-400">
            <div className="container mx-auto px-6 flex flex-col items-center text-center">
                 <div className="w-16 h-16 bg-nobel-gold rounded-full flex items-center justify-center text-stone-900 mb-8 shadow-[0_0_30px_rgba(197,160,89,0.3)]">
                    <Send size={32} />
                 </div>
                 <h2 className="font-serif text-4xl md:text-6xl mb-8 text-white">не Пообщаемся?</h2>
                 <p className="text-xl max-w-2xl mb-12 leading-relaxed">
                    Чаще всего я онлайн и отвечаю лично. Напишите, кратко опишите задачу — задам уточняющие вопросы, предложу форматы работы и честно скажу, чем могу быть полезен.
                 </p>
                 <a href="https://t.me/your_username" target="_blank" rel="noreferrer" className="px-8 py-4 bg-white text-stone-900 font-bold tracking-widest uppercase rounded-full hover:bg-nobel-gold hover:text-white transition-all duration-300 transform hover:scale-105 shadow-lg">
                    Написать neТельману
                 </a>
            </div>
        </section>

      </main>

      <footer className="bg-stone-950 text-stone-600 py-12 border-t border-stone-800">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="text-center md:text-left">
                <div className="text-stone-300 font-serif font-bold text-2xl mb-2">neTELMAN</div>
                <p className="text-sm">neVideo • neCode • neDesign</p>
            </div>
            <div className="flex gap-6 text-sm font-medium">
                <a href="#video" className="hover:text-nobel-gold transition-colors">не Видео</a>
                <a href="#dev" className="hover:text-nobel-gold transition-colors">не Разработка</a>
                <a href="#design" className="hover:text-nobel-gold transition-colors">не Дизайн</a>
            </div>
        </div>
        <div className="text-center mt-12 text-xs text-stone-700">
            © 2025 neTelman. Не формально, но по делу.
        </div>
      </footer>
    </div>
  );
};

export default App;