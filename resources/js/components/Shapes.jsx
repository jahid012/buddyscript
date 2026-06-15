import React from 'react';
import { asset } from '../lib/asset';

export default function Shapes() {
    return (
        <>
            <div className="_shape_one">
            			<img src={asset('/assets/images/shape1.svg')} alt="" className="_shape_img" />
            			<img src={asset('/assets/images/dark_shape.svg')} alt="" className="_dark_shape" />
            		</div>
            <div className="_shape_two">
            			<img src={asset('/assets/images/shape2.svg')} alt="" className="_shape_img" />
            			<img src={asset('/assets/images/dark_shape1.svg')} alt="" className="_dark_shape _dark_shape_opacity" />
            		</div>
            <div className="_shape_three">
            			<img src={asset('/assets/images/shape3.svg')} alt="" className="_shape_img" />
            			<img src={asset('/assets/images/dark_shape2.svg')} alt="" className="_dark_shape _dark_shape_opacity" />
            		</div>
        </>
    );
}
