import Footer from '@/components/Footer'
import { Header } from '@/components/Header'
import type { PropsWithChildren } from 'react'

export default function Layout({ children }: PropsWithChildren<unknown>) {
  return <div className='w-full max-w-360 mx-auto'>
        <Header/>
        {children}
        <Footer/>
    </div>
}
