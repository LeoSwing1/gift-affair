"use client";
import {useEffect} from "react";
export default function ThemePreview({theme}:{theme?:string}){useEffect(()=>{if(!theme)return;const root=document.documentElement;const previous=root.dataset.theme;root.dataset.themePreview=theme;root.dataset.theme=theme;return()=>{delete root.dataset.themePreview;if(previous)root.dataset.theme=previous;};},[theme]);return theme?<div className="seasonal-preview-notice">PRIVATE THEME PREVIEW · Not published</div>:null;}
