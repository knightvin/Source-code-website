import { Leaf } from 'lucide-react';
import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <Leaf
            {...(props as any)}
            className={`${props.className} text-emerald-500`}
        />
    );
}
