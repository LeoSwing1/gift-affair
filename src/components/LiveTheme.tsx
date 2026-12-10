'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {findTheme} from '@/lib/themes';
import {usePublicFeed} from '@/lib/public-feed';
function ThemeFeed(){const data=usePublicFeed<{active:string;intensity:string}>('/api/theme');useEffect(()=>{if(!data||document.documentElement.dataset.themePreview)return;const t=findTheme(data.active);if(t){document.documentElement.dataset.theme=t.id;document.documentElement.dataset.intensity=data.intensity;}},[data]);return null;}
export default function LiveTheme(){const path=usePathname();return path.startsWith('/admin')?null:<ThemeFeed/>;}
