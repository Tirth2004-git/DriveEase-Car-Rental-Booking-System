import { cars } from "../assets/assets";
import Carcard from "../components/Carcard";

import React from 'react'

const CarPage = () => {
  return (
     <div className="grid grid-cols-3 gap-6">
      {cars.map((car)=>(
        <Carcard key={car.id} car={car}/>
      ))} 

    </div>
  )
}

export default CarPage