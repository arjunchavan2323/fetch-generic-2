const cl=console.log;
const postcontainer=document.getElementById("postcontainer")
const postform=document.getElementById("postform")
const titlecontrol=document.getElementById("title")
const bodycontrol=document.getElementById("body")
const userIdcontrol=document.getElementById("userId")
const updatebtn=document.getElementById("updatebtn")
const submitbtn=document.getElementById("submitbtn")
const spinner=document.getElementById("spinner")


let base_url=`https://matchine-test1-default-rtdb.firebaseio.com`

let post_url=`${base_url}/posts.json`


function snackbar(msg, icon){
    Swal.fire({
        title:msg,
        timmer:2000,
        icon:icon
    })
}


function tooglespinner(flag){
   if(!!flag){
    spinner.classList.remove('d-none')
   }else{
    spinner.classList.add('d-none')
   }
}



let postArray=[]

function makeapicall(api_url, method_name, msgbody=null){
    msgbody=msgbody ? JSON.stringify(msgbody) : null;
tooglespinner(true)
   return fetch(api_url, {
        method:method_name, 
        body:msgbody,
        headers:{
            'content-type':'application/json',
            'auth':'jwt token form local storage'
        }
    })

    .then(resobj => {
        return resobj.json()
        .then(res => {
            if(!resobj.ok){
                let err=resobj.statusText || res.error || 'something went wrong the error'
                throw new Error(err)
                
            }
            return res
        })
    })
    
    .finally(() => {
     tooglespinner(false)
    })
}

makeapicall(post_url, 'GET')
.then(res => {
  for (const key in res) {
    postArray.push({...res[key], id:key})
    //   cl(res)
    createcard(postArray)
  }
  
})

.catch(err => {
    cl(err)
    snackbar(err, 'error')
})






function createcard(arr){
    let result=''
    for(let i=arr.length-1; i >=0; i--){
        result+=
        `
           <div class="col-md-4 mb-3"  id="${arr[i].id}">
            <div class="card h-100">
                <div class="card-header">
                    <h6>${arr[i].title}    ${arr[i].id}</h6>
                </div>
                <div class="card-body">
                  <p>${arr[i].body}</p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="editbtn(this)" class="btn btn-primary">edit</button>
                    <button onclick="deletebtn(this)" class="btn btn-danger">Delete</button>
                </div>
            </div>
        </div>

        `
    }
    postcontainer.innerHTML=result
}






























function onpostsubmit(eve){
    tooglespinner(true)
    eve.preventDefault()
    let postobj={
         title:titlecontrol.value,
         body:bodycontrol.value,
         userId:userIdcontrol.value
    }
    // cl(postobj)
    makeapicall(post_url, 'POST', postobj)

    .then(res => {
        cl(res)
        tooglespinner(false)
        postform.reset()
        let col=document.createElement('div')
        col.className='col-md-4'
        col.id=res.name;
          col.innerHTML=
          `
           <div class="card h-100">
                <div class="card-header">
                    <h6>${postobj.title} ${res.name}</h6>
                </div>
                <div class="card-body">
                  <p>${postobj.body}</p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="editbtn(this)" class="btn btn-primary">edit</button>
                    <button onclick="deletebtn(this)" class="btn btn-danger">Delete</button>
                </div>
            </div>

          `
          postcontainer.prepend(col)
    })
    .catch(err => {
        cl(err)
         snackbar(err, 'error')
    })
}


function editbtn(ele){
    tooglespinner(true)
   let edit_id=ele.closest('.col-md-4').id;
   cl(edit_id)
   localStorage.setItem("edit_id", edit_id)
   let edit_url=`${base_url}/posts/${edit_id}.json`
   cl(edit_url)
   makeapicall(edit_url, 'GET')
   .then(res => {
    tooglespinner(false)
    titlecontrol.value=res.title,
    bodycontrol.value=res.body,
    userIdcontrol.value=res.userId,
    updatebtn.classList.remove('d-none'),
    submitbtn.classList.add('d-none')

   })

   .catch(err => {
    cl(err)
     snackbar(err, 'error')
   })
}



function onpostupdate(eve){
    tooglespinner(true)
    let update_id=localStorage.getItem("edit_id")
    let update_url=`${base_url}/posts/${update_id}.json`
    let updatesobj={
        title:titlecontrol.value,
        body:bodycontrol.value,
        userId:userIdcontrol.value,
        id:update_id

    }
    makeapicall(update_url, 'PATCH', updatesobj)

    .then(res => {
        postform.reset()
        tooglespinner(false)
        let col=document.getElementById(update_id)
        col.querySelector('.card-header h6').innerText=res.title
        col.querySelector('.card-body p').innerText=res.body,
        updatebtn.classList.add('d-none')
        submitbtn.classList.remove('d-none')


    })

    .catch(err => {
        cl(err)
         snackbar(err, 'error')
    })
    
}


function deletebtn(ele){
    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed) {

      let delete_id=ele.closest('.col-md-4').id
   let delete_url=`${base_url}/posts/${delete_id}.json`
   makeapicall(delete_url, 'DELETE')
   .then(res => {
    cl(res)
    ele.closest('.col-md-4').remove()
   })

   .catch(err => {
    cl(err)
     snackbar(err, 'error')
   })
  }
    
});
 

   
}



updatebtn.addEventListener("click", onpostupdate)
postform.addEventListener("submit", onpostsubmit)